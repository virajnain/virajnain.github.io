/* ==========================================================
   menu.js — home screen behavior: splash, tiles, zoom
   transition, loading page files, toggles, keyboard, clock.
   Needs channels.js and audio.js loaded first.
   ========================================================== */

(function () {
  const { channels, svg, gradient, pageUrl, slots } = window.SITE;
  const Sound = window.Sound;
  const $ = (id) => document.getElementById(id);

  const grid = $('grid'), menu = $('menu'), splash = $('splash');
  const chEl = $('ch'), banner = $('banner'), page = $('page');
  const homeBtn = $('homeBtn'), sfxBtn = $('sfxBtn');

  /* ---------- Build the grid ---------- */
  const cells = [...channels, ...Array(Math.max(0, slots - channels.length)).fill(null)];
  grid.innerHTML = cells.map((c, i) => c
    ? `<button class="tile" role="listitem" data-i="${i}" aria-label="${c.name}">
         <div class="art" style="background:${gradient(c.colors)}">${svg(c.icon)}<span class="lbl">${c.name}</span></div>
       </button>`
    : `<div class="tile empty" role="listitem" aria-hidden="true"></div>`
  ).join('');
  const tiles = [...grid.querySelectorAll('button.tile')];

    /* ---------- Footer buttons ---------- */
  // Right button: one switch for music and sound effects together
  if (Sound.musicOn !== Sound.sfxOn) { Sound.setSfx(true); Sound.setMusic(true); } // tidy up old settings

  function paintSound() {
    const on = Sound.sfxOn;
    sfxBtn.classList.toggle('off', !on);
    sfxBtn.setAttribute('aria-pressed', on);
    sfxBtn.querySelector('small').textContent = on ? 'Sound on' : 'Sound off';
  }
  sfxBtn.addEventListener('click', () => {
    Sound.init();
    const on = !Sound.sfxOn;
    Sound.setSfx(on);
    Sound.setMusic(on);
    if (on) Sound.play('toggle');
    paintSound();
  });
  paintSound();

  // Left button: back to the main site, with the "back" sound first
  homeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    Sound.play('back');
    setTimeout(() => { location.href = homeBtn.href; }, 250);
  });

  // Hover tick on every button outside the grid
  document.addEventListener('mouseover', (e) => {
    const b = e.target.closest('.round, .pill, .back');
    if (b && !b.contains(e.relatedTarget)) Sound.play('hover');
  });

  /* ---------- Splash ---------- */
  let entered = false;
  function enter() {
    if (entered) return;
    entered = true;
    Sound.init(); Sound.play('start');
    if (Sound.musicOn) setTimeout(Sound.startMusic, 350);
    splash.classList.add('out');
    setTimeout(() => splash.remove(), 600);
  }
  splash.addEventListener('click', enter);
  splash.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); }
  });
  // Try to play right away. If the browser blocks it, the music starts on the
  // first click, tap or keypress anywhere on the site.
  Sound.init();
  if (Sound.musicOn) Sound.startMusic();
  function unlock() {
    Sound.resume();
    if (Sound.musicOn) Sound.startMusic();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, unlock));

  /* ---------- Tile highlight ---------- */
  let cur = -1;
  function highlight(i, sound = true) {
    if (i === cur) return;
    tiles.forEach((t) => t.classList.remove('on'));
    cur = i;
    if (i >= 0) { tiles[i].classList.add('on'); if (sound) Sound.play('hover'); }
  }
  tiles.forEach((t, i) => {
    t.addEventListener('mouseenter', () => highlight(i));
    t.addEventListener('mouseleave', () => highlight(-1, false));
    t.addEventListener('focus', () => highlight(i));
    t.addEventListener('click', () => openChannel(i));
  });

  /* ---------- Channel zoom ---------- */
  let openIdx = -1, busy = false;

  function setRect(r, radius) {
    Object.assign(chEl.style, {
      top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: radius
    });
  }

  function openChannel(i) {
    if (busy || openIdx >= 0) return;
    busy = true; openIdx = i;
    const c = channels[i];
    Sound.play('select');
    banner.style.background = gradient(c.colors);
    banner.innerHTML = `<div class="inner">${svg(c.icon)}<h2>${c.name}</h2><p>${c.sub}</p></div>`;
    chEl.classList.remove('full');
    setRect(tiles[i].getBoundingClientRect(), '18px');
    chEl.hidden = false;
    void chEl.offsetWidth; // let the browser draw the small size before growing
    setTimeout(() => Sound.play('open'), 60);
    setRect({ top: 0, left: 0, width: 0, height: 0 }, '0px');
    chEl.style.width = '100vw'; chEl.style.height = '100vh';
    chEl.classList.add('full');
    menu.classList.add('dim');
    setTimeout(() => { busy = false; $('startBtn').focus({ preventScroll: true }); }, 450);
  }

  function closeChannel() {
    if (busy || openIdx < 0) return;
    busy = true; Sound.play('back');
    chEl.classList.remove('full');
    setRect(tiles[openIdx].getBoundingClientRect(), '18px');
    menu.classList.remove('dim');
    const i = openIdx;
    setTimeout(() => { chEl.hidden = true; openIdx = -1; busy = false; tiles[i].focus({ preventScroll: true }); }, 460);
  }

    /* ---------- Pages ----------
     Every page and post is shown inside the menu, so the music never stops. */
  let shown = ''; // the #hash of the page currently showing

  const channelFor = (path) => channels.find((c) => path.includes(`pages/${c.id}/`)) || channels[0];

  async function loadPage(path, sound = true) {
    const url = new URL(path, location.href);
    if (url.pathname.endsWith('/')) url.pathname += 'index.html';

    let doc;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    } catch (e) {
      url.searchParams.set('direct', '1'); // can't fetch (e.g. opened from disk): load it normally
      location.href = url.href;
      return;
    }

    const content = doc.querySelector('main.content');
    content.querySelectorAll('[src],[href]').forEach((el) => {
      const attr = el.hasAttribute('src') ? 'src' : 'href';
      const v = el.getAttribute(attr);
      if (v && !/^(#|[a-z]+:|\/\/)/i.test(v)) el.setAttribute(attr, new URL(v, url).href);
    });

    const c = channelFor(url.pathname);
    if (sound) Sound.play('start');
    page.innerHTML =
      `<header class="phead" style="--c1:${c.colors[0]};--c2:${c.colors[1]}">
         ${svg(c.icon)}<h1>${c.name}</h1><button class="back" id="back">◀ Menu</button>
       </header>`;
    page.appendChild(document.adoptNode(content));
    $('back').addEventListener('click', leavePage);

    page.hidden = false; page.scrollTop = 0;
    chEl.hidden = true; chEl.classList.remove('full');
    menu.classList.add('dim');
    openIdx = -1; busy = false;

    const rel = url.pathname.slice(url.pathname.indexOf('pages/'));
    shown = rel === `pages/${c.id}/index.html` ? c.id : rel;
    if (location.hash.slice(1) !== shown) location.hash = shown;
    document.title = doc.title || document.body.dataset.siteName;
  }

  function showPage(i, sound = true) {
    const c = channels[i];
    if (c.url) { window.open(c.url, '_blank', 'noopener'); return closeQuiet(); }
    loadPage(pageUrl(c), sound);
  }

  // Links between your own pages (e.g. Writing -> a post) open inside the menu too
  page.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href);
    const p = url.pathname;
    if (url.origin !== location.origin || !p.includes('/pages/')) return;
    if (!p.endsWith('.html') && !p.endsWith('/')) return; // PDFs, images etc. open normally
    e.preventDefault();
    loadPage(url.href);
  });

  function closeQuiet() {
    chEl.hidden = true; chEl.classList.remove('full');
    menu.classList.remove('dim'); openIdx = -1; busy = false;
  }

  function hidePage() {
    shown = '';
    page.hidden = true; page.innerHTML = '';
    menu.classList.remove('dim');
    document.title = document.body.dataset.siteName;
  }
  function leavePage() {
    Sound.play('back');
    hidePage();
    try { history.replaceState(null, '', location.pathname + location.search); }
    catch (e) { location.hash = ''; }
  }

  $('menuBtn').addEventListener('click', closeChannel);
  $('startBtn').addEventListener('click', () => { if (openIdx >= 0 && !busy) showPage(openIdx); });

  /* ---------- #links: index.html#writing or index.html#pages/writing/posts/x.html ---------- */
  function route(sound) {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === shown) return;
    const i = channels.findIndex((c) => c.id === h);
    if (i >= 0) showPage(i, sound);
    else if (h.startsWith('pages/')) loadPage(h, sound);
    else if (!page.hidden) hidePage();
  }
  addEventListener('hashchange', () => route(true));
  if (location.hash.length > 1) route(false); // page opens under the start screen; the click starts the music
  
  /* ---------- Keyboard ---------- */
  addEventListener('keydown', (e) => {
    if (!entered) return;
    if (e.key === 'Escape') {
      if (!page.hidden) leavePage(); else if (openIdx >= 0) closeChannel();
      return;
    }
    if (openIdx >= 0 || !page.hidden) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    if (e.key in moves) {
      e.preventDefault();
      const n = Math.min(tiles.length - 1, Math.max(0, cur < 0 ? 0 : cur + moves[e.key]));
      tiles[n].focus();
    }
  });

  /* ---------- Clock ---------- */
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function clock() {
    const d = new Date();
    const h = d.getHours() % 12 || 12;
    const m = String(d.getMinutes()).padStart(2, '0');
    $('time').innerHTML = `${h}<i style="opacity:${d.getSeconds() % 2 ? 0 : 1}">:</i>${m}`;
    $('date').textContent = `${DAYS[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`;
  }
  clock(); setInterval(clock, 1000);
})();
