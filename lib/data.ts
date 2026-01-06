import React from "react";
import { FaReact } from "react-icons/fa";


export const projectsData = [
  {
    title: "Mentions Market Alpha Predictor",
    description:
      "Built a retrieval-augmented LLM pipeline that ingests historical earnings calls, shareholder meetings, and real-time news to predict word-level outcomes in Kalshi mentions markets, optimizing bet sizing based on confidence scores.",
    tags: ["NLP", "RAG", "LLMs", "Python", "+2"],
    date: "Dec 2025",
    link: "",
    index: 1,
  },
  {
    title: "Journaling App",
    description:
      "Developed a full-stack journaling platform with Markdown support, SQLite persistence, and full CRUD functionality, featuring post search, previews, editing, and live AJAX-based filtering.",
    tags: ["Flask", "SQLite", "Markdown", "JavaScript", "+1"],
    date: "Nov 2025",
    link: "https://github.com/virajnain/journal-app",
    index: 2,
  },
  {
    title: "Habit Tracking App",
    description:
      "Built a habit tracking web app with persistent storage, streak computation, and historical views, enabling users to log habits, analyze consistency over time, and update entries dynamically.",
    tags: ["Flask", "SQLite", "JavaScript", "HTML", "CSS"],
    date: "Nov 2025",
    link: "https://github.com/virajnain/habit-tracker",
    index: 3,
  },
  {
    title: "Time Logging App",
    description:
      "Implemented a time logging system to record and categorize work sessions, with timestamped entries, summary views, and historical tracking to analyze time allocation patterns.",
    tags: ["Flask", "SQLite", "Python", "HTML", "CSS"],
    date: "Nov 2025",
    link: "https://github.com/virajnain/time-logger",
    index: 4,
  },
  {
    title: "Algorithmic Trading Bot",
    description:
      "Built and backtested systematic trading strategies, including Long/Short and Markov-chain-based approaches, with performance analysis and visualization.",
    tags: ["Pandas", "Matplotlib", "yfinance", "+2"],
    date: "Sep 2025",
    link: "https://github.com/virajnain/algo-trading",
    index: 5,
  },
  {
    title: "Movie Recommendation System",
    description:
      "Created and trained a model using MovieLens dataset to  provide personalized film suggesstions based on genres and ratings.",
    tags: ["PyTorch", "Flask", "HTML", "CSS", "+1"],
    date: "Jul 2025",
    link: "https://github.com/virajnain/movie-recs",
    index: 6,
  },
  {
    title: "Image Denoising Model",
    description:
      "Contributed to NODE-ImgNet, a PDE and neural network based image denoising model. Worked on regularization.",
    tags: ["PyTorch", "NumPy", "Pandas", "+2"],
    date: "May 2025",
    link: "",
    index: 7,
  },
  {
    title: "Erdos-Szekeres Problem",
    description:
      "Coded a proof to the 7-point case of the Erdos Szekeres problem of convex n-gons using Glucose42 SAT Solver.",
    tags: ["C++", "CMake", "Glucose42"],
    date: "Mar 2024",
    link: "https://github.com/virajnain/erdos-szekeres-problem",
    index: 8,
  },
] as const;

export const skillsData = [
  "Python",
  "Java",
  "Matlab",
  "R",
  "NumPy",
  "Pandas",
  "PyTorch",
  "Flask",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Git",
  "Tailwind",
  "HTML",
  "CSS",
] as const;
