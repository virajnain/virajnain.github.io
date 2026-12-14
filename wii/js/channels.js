/* ==========================================================
   channels.js — the list of channels on the menu.
   To add a channel: add an entry to SITE.channels and make a
   folder pages/<id>/ with an index.html (copy an existing one).
   ========================================================== */

window.SITE = (function () {
  // Icon shapes, drawn in a 64x64 box, filled white.
  const icons = {
    about: '<circle cx="32" cy="22" r="11"/><path d="M12 54c2-12 10-18 20-18s18 6 20 18z"/>',
    projects: '<rect x="10" y="34" width="20" height="18" rx="4"/><rect x="34" y="34" width="20" height="18" rx="4"/><rect x="22" y="12" width="20" height="18" rx="4"/>',
    writing: '<path d="M44 8l12 12-28 28-16 4 4-16z"/><path d="M38 14l12 12" stroke="rgba(0,0,0,.18)" stroke-width="3"/>',
    contact: '<rect x="8" y="16" width="48" height="34" rx="6"/><path d="M10 19l22 17 22-17" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="4" stroke-linejoin="round"/>',
    linkedin: '<rect x="8" y="20" width="48" height="32" rx="6"/><path d="M24 20v-5a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v5" fill="none" stroke="#fff" stroke-width="5"/><rect x="8" y="32" width="48" height="4" fill="rgba(0,0,0,.15)"/>',
    music: '<path d="M24 46V14l28-6v32" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="18" cy="46" r="8"/><circle cx="46" cy="40" r="8"/>',
    reads: '<path d="M32 16c-6-5-15-6-24-5v36c9-1 18 0 24 5z"/><path d="M32 16c6-5 15-6 24-5v36c-9-1-18 0-24 5z" opacity=".85"/>'
  };

  // id     = folder name in pages/ and the #link on the menu
  // colors = the two gradient colors for the tile and page header
  // url    = optional: if set, Start opens this link instead of a page
  const channels = [
    { id: 'about-me',     name: 'About Me',     icon: 'about',    colors: ['#5ec8f2', '#1d8fd8'], sub: 'Who I am' },
    { id: 'projects',     name: 'Projects',     icon: 'projects', colors: ['#7ad66b', '#2f9e4b'], sub: 'Things I have built' },
    { id: 'writing',      name: 'Writing',      icon: 'writing',  colors: ['#ffb54a', '#ee7b1c'], sub: 'Essays and notes' },
    { id: 'contact',      name: 'Contact',      icon: 'contact',  colors: ['#ff7f9b', '#e0436a'], sub: 'Say hello' },
    { id: 'linkedin',     name: 'LinkedIn',     icon: 'linkedin', colors: ['#5a8ff0', '#2a55c4'], sub: 'Work and experience', url: 'https://www.linkedin.com/in/viraj-nain/' },
  ];

  const svg = (key) => `<svg viewBox="0 0 64 64" fill="#fff" aria-hidden="true">${icons[key]}</svg>`;
  const gradient = (c) => `linear-gradient(160deg,${c[0]},${c[1]})`;
  const pageUrl = (ch) => `pages/${ch.id}/index.html`;

  return { icons, channels, svg, gradient, pageUrl, slots: 12 };
})();
