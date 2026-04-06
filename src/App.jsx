import { useState, useEffect, useCallback } from "react";

// ── DATA ──────────────────────────────────────────────────────────────────────

const EXAMS = {
  JEE: {
    label: "JEE",
    color: "#FF6B35",
    accent: "#FF9A6C",
    subjects: {
      Physics: {
        chapters: [
          "Units & Measurement","Kinematics","Laws of Motion","Work, Energy & Power",
          "Rotational Motion","Gravitation","Properties of Matter","Thermodynamics",
          "Waves & Oscillations","Electrostatics","Current Electricity","Magnetism",
          "Electromagnetic Induction","Optics","Modern Physics",
        ],
      },
      Chemistry: {
        chapters: [
          "Some Basic Concepts","Atomic Structure","Chemical Bonding","States of Matter",
          "Thermodynamics","Equilibrium","Electrochemistry","Chemical Kinetics",
          "Coordination Compounds","Organic Chemistry Basics","Hydrocarbons",
          "Haloalkanes","Alcohols & Phenols","Carbonyl Compounds","Biomolecules",
        ],
      },
      Mathematics: {
        chapters: [
          "Sets & Relations","Complex Numbers","Matrices & Determinants","Permutations",
          "Binomial Theorem","Sequences & Series","Limits & Continuity","Differentiation",
          "Integration","Differential Equations","Vectors","3D Geometry",
          "Probability","Statistics","Trigonometry",
        ],
      },
    },
    mockDuration: 180,
    mockQuestions: 90,
  },
  CET: {
    label: "MHT-CET",
    color: "#6C63FF",
    accent: "#9B94FF",
    subjects: {
      Physics: {
        chapters: [
          "Circular Motion","Gravitation","Rotational Motion","Oscillations",
          "Elasticity","Surface Tension","Wave Motion","Stationary Waves",
          "Kinetic Theory","Wave Theory of Light","Interference","Diffraction",
          "Electrostatics","Current Electricity","Magnetic Effects","EMI & AC",
        ],
      },
      Chemistry: {
        chapters: [
          "Solid State","Solutions","Electrochemistry","Chemical Kinetics",
          "General Principles","p-Block Elements","d & f Block","Coordination Compounds",
          "Halogen Derivatives","Alcohols","Ethers","Aldehydes & Ketones",
          "Carboxylic Acids","Amines","Biomolecules",
        ],
      },
      Mathematics: {
        chapters: [
          "Mathematical Logic","Matrices","Trigonometric Functions","Pair of Lines",
          "Vectors","Line & Plane","Linear Programming","Continuity",
          "Differentiation","Application of Derivatives","Integration",
          "Definite Integrals","Differential Equations","Probability Distribution","Bernoulli Trials",
        ],
      },
    },
    mockDuration: 90,
    mockQuestions: 150,
  },
  NEET: {
    label: "NEET",
    color: "#00C9A7",
    accent: "#4DFFD9",
    subjects: {
      Physics: {
        chapters: [
          "Physical World","Kinematics","Laws of Motion","Work & Energy",
          "Motion of System","Gravitation","Mechanical Properties","Thermal Properties",
          "Thermodynamics","Kinetic Theory","Oscillations","Waves",
          "Electrostatics","Current Electricity","Magnetic Effects","EMI",
        ],
      },
      Chemistry: {
        chapters: [
          "Some Basic Concepts","Structure of Atom","Classification","Chemical Bonding",
          "States of Matter","Equilibrium","Redox Reactions","Hydrogen",
          "s-Block Elements","p-Block Elements","Organic Chemistry","Hydrocarbons",
          "Environmental Chemistry","Solid State","Electrochemistry",
        ],
      },
      Biology: {
        chapters: [
          "The Living World","Biological Classification","Plant Kingdom","Animal Kingdom",
          "Morphology of Flowering Plants","Cell Biology","Cell Division","Photosynthesis",
          "Respiration","Plant Growth","Sexual Reproduction","Genetics",
          "Evolution","Human Health","Biotechnology","Ecology",
        ],
      },
    },
    mockDuration: 200,
    mockQuestions: 200,
  },
};

// ── QUESTIONS DATA ────────────────────────────────────────────────────────────
import { QUESTIONS, getAllQuestions } from './questions.js';

const allRealQuestions = getAllQuestions();

function getQuestions(exam, subject, chapter, difficulty, count = 10) {
  let pool = allRealQuestions.filter(q => q.subject === subject && q.chapter === chapter);
  if (pool.length === 0) {
    pool = allRealQuestions.filter(q => q.subject === subject);
  }
  if (pool.length === 0) {
    pool = allRealQuestions;
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length)).map((q, i) => ({
    ...q,
    id: `${exam}-${subject}-${chapter}-${difficulty}-${i}-${Date.now()}`,
    difficulty: difficulty,
    exam: exam,
    marks: difficulty === "hard" ? 4 : difficulty === "medium" ? 3 : 2,
  }));
}

function getMockQuestions(exam) {
  const pool = allRealQuestions.filter(q => q.exam === exam || q.exam === undefined);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const cfg = EXAMS[exam];
  return shuffled.slice(0, cfg.mockQuestions).map((q, i) => ({
    ...q,
    id: `mock-${exam}-${i}-${Date.now()}`,
    exam: exam,
  }));
}

// ── ICONS ─────────────────────────────────────────────────────────────────────

const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    book: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>,
    test: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    trophy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 17 16 21"/><line x1="12" y1="17" x2="12" y2="11"/><path d="M6 3H3v7a9 9 0 0 0 18 0V3h-3"/><path d="M6 3v4a6 6 0 0 0 12 0V3"/></svg>,
    clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    arrow: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    back: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    flag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
    brain: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  };
  return icons[name] || null;
};

// ── STYLES ────────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #030508;
    --surface: #0a0d14;
    --card: #111622;
    --card-hover: #161b28;
    --border: rgba(255,255,255,0.06);
    --border-hover: rgba(255,255,255,0.12);
    --text: #F8F9FC;
    --text-secondary: #A8B2C8;
    --muted: #5C6478;
    --accent: #FF6B35;
    --accent-light: #FF8C5A;
    --accent2: #6366F1;
    --accent2-light: #818CF8;
    --accent3: #10B981;
    --warning: #F59E0B;
    --error: #EF4444;
    --font: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    --mono: 'JetBrains Mono', monospace;
    --shadow-sm: 0 2px 8px rgba(0,0,0,0.3);
    --shadow-md: 0 4px 20px rgba(0,0,0,0.4);
    --shadow-lg: 0 8px 40px rgba(0,0,0,0.5);
    --shadow-glow: 0 0 40px rgba(99,102,241,0.15);
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --radius-xl: 24px;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font); -webkit-font-smoothing: antialiased; }

  .app {
    min-height: 100vh;
    background: var(--bg);
    position: relative;
    overflow-x: hidden;
  }

  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background:
      radial-gradient(ellipse 80% 60% at 100% -20%, rgba(99,102,241,0.15) 0%, transparent 50%),
      radial-gradient(ellipse 60% 50% at -10% 100%, rgba(16,185,129,0.08) 0%, transparent 50%),
      radial-gradient(ellipse 50% 40% at 50% 50%, rgba(255,107,53,0.03) 0%, transparent 60%);
    pointer-events: none;
    z-index: 0;
  }

  .app::after {
    content: '';
    position: fixed;
    inset: 0;
    background: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    opacity: 0.02;
    pointer-events: none;
    z-index: 0;
  }

  .content { position: relative; z-index: 1; }

  /* NAV */
  .nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 72px;
    background: rgba(3,5,8,0.8);
    backdrop-filter: blur(24px) saturate(180%);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 32px;
    gap: 8px;
    z-index: 100;
  }
  .nav-logo {
    font-weight: 800;
    font-size: 22px;
    letter-spacing: -0.5px;
    background: linear-gradient(135deg, #FF6B35 0%, #FF8C5A 50%, #6366F1 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-right: auto;
    flex-shrink: 0;
  }
  .nav-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: var(--radius-md);
    border: none;
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
  }
  .nav-btn:hover { background: rgba(255,255,255,0.04); color: var(--text); }
  .nav-btn.active { background: linear-gradient(135deg, rgba(255,107,53,0.15), rgba(99,102,241,0.15)); color: var(--accent); }

  .exam-pills { display: flex; gap: 8px; margin-left: auto; }
  .exam-pill {
    padding: 8px 18px;
    border-radius: 100px;
    border: 1.5px solid var(--border);
    background: transparent;
    font-family: var(--font);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    letter-spacing: 0.2px;
  }
  .exam-pill:hover { border-color: var(--border-hover); transform: translateY(-1px); }
  .exam-pill.active { border-width: 2px; }

  .main { padding-top: 72px; }

  /* HERO */
  .hero {
    padding: 80px 32px 100px;
    max-width: 1400px;
    margin: 0 auto;
  }
  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 100px;
    background: linear-gradient(135deg, rgba(255,107,53,0.1), rgba(99,102,241,0.1));
    border: 1px solid rgba(255,107,53,0.2);
    font-size: 12px;
    font-weight: 600;
    color: var(--accent);
    letter-spacing: 0.5px;
    margin-bottom: 28px;
    text-transform: uppercase;
  }
  .hero h1 {
    font-size: clamp(40px, 6vw, 72px);
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -3px;
    margin-bottom: 24px;
    max-width: 900px;
  }
  .hero h1 .grad {
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .hero-sub {
    font-size: 18px;
    color: var(--text-secondary);
    line-height: 1.7;
    max-width: 600px;
    margin-bottom: 40px;
    font-weight: 400;
  }
  .hero-actions { display: flex; gap: 16px; flex-wrap: wrap; }

  /* BTN */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 28px;
    border-radius: var(--radius-md);
    border: none;
    font-family: var(--font);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    letter-spacing: 0.2px;
  }
  .btn-primary {
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    color: white;
    box-shadow: 0 4px 24px rgba(255,107,53,0.35), inset 0 1px 0 rgba(255,255,255,0.1);
  }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(255,107,53,0.45), inset 0 1px 0 rgba(255,255,255,0.1); }
  .btn-ghost {
    background: rgba(255,255,255,0.03);
    color: var(--text);
    border: 1px solid var(--border);
    backdrop-filter: blur(8px);
  }
  .btn-ghost:hover { background: rgba(255,255,255,0.06); border-color: var(--border-hover); transform: translateY(-1px); }
  .btn-sm { padding: 10px 18px; font-size: 13px; }
  .btn-lg { padding: 18px 36px; font-size: 16px; }

  /* STATS ROW */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin: 60px 0 0;
  }
  .stat-card {
    padding: 28px;
    background: linear-gradient(135deg, var(--card), var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    position: relative;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
  }
  .stat-card:hover { border-color: var(--border-hover); transform: translateY(-4px); box-shadow: var(--shadow-glow); }
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    font-size: 24px;
  }
  .stat-val {
    font-size: 36px;
    font-weight: 800;
    letter-spacing: -2px;
    font-family: var(--mono);
    background: linear-gradient(135deg, var(--text), var(--text-secondary));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .stat-label { font-size: 14px; color: var(--muted); margin-top: 6px; font-weight: 500; }

  /* SECTION */
  .section { max-width: 1400px; margin: 0 auto; padding: 0 32px 80px; }
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; }
  .section-title {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -1px;
    background: linear-gradient(135deg, var(--text), var(--text-secondary));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .section-subtitle { font-size: 15px; color: var(--muted); margin-top: 8px; }

  /* SUBJECT CARDS */
  .subjects-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .subject-card {
    padding: 32px;
    background: linear-gradient(145deg, var(--card), var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    cursor: pointer;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }
  .subject-card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, transparent, rgba(255,255,255,0.02));
    pointer-events: none;
  }
  .subject-card::after {
    content: '';
    position: absolute;
    top: -50%; right: -50%;
    width: 100%; height: 100%;
    background: radial-gradient(circle, var(--subject-color, var(--accent)) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.5s;
    pointer-events: none;
  }
  .subject-card:hover { border-color: var(--border-hover); transform: translateY(-8px) scale(1.02); box-shadow: var(--shadow-lg); }
  .subject-card:hover::after { opacity: 0.08; }
  .subject-icon { font-size: 48px; margin-bottom: 20px; }
  .subject-name { font-size: 24px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px; }
  .subject-count { font-size: 14px; color: var(--muted); margin-bottom: 16px; }
  .subject-stats { display: flex; gap: 20px; font-size: 13px; color: var(--text-secondary); }
  .subject-stat { display: flex; align-items: center; gap: 6px; }

  /* PRACTICE */
  .subject-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }
  .subject-tab {
    padding: 12px 24px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: transparent;
    font-family: var(--font);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    color: var(--text-secondary);
  }
  .subject-tab.active {
    background: linear-gradient(135deg, var(--card), var(--surface));
    border-color: var(--accent);
    border-width: 2px;
    color: var(--text);
    box-shadow: 0 0 20px rgba(255,107,53,0.1);
  }
  .subject-tab:hover:not(.active) { border-color: var(--border-hover); color: var(--text); }

  .diff-row { display: flex; gap: 12px; margin-bottom: 28px; flex-wrap: wrap; }
  .diff-btn {
    padding: 10px 24px;
    border-radius: 100px;
    border: 1px solid var(--border);
    background: transparent;
    font-family: var(--font);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .diff-btn:hover:not(.active) { border-color: var(--border-hover); transform: translateY(-1px); }
  .diff-btn.easy.active  { border-color: var(--accent3); color: var(--accent3); background: rgba(16,185,129,0.1); box-shadow: 0 0 20px rgba(16,185,129,0.15); }
  .diff-btn.medium.active { border-color: var(--warning); color: var(--warning); background: rgba(245,158,11,0.1); box-shadow: 0 0 20px rgba(245,158,11,0.15); }
  .diff-btn.hard.active  { border-color: var(--accent); color: var(--accent); background: rgba(255,107,53,0.1); box-shadow: 0 0 20px rgba(255,107,53,0.15); }

  .chapters-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
  .chapter-card {
    padding: 24px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }
  .chapter-card::before {
    content: '';
    position: absolute;
    left: 0; top: 0; bottom: 0;
    width: 4px;
    background: linear-gradient(180deg, var(--card-accent, var(--accent)), transparent);
    opacity: 0.5;
    transition: opacity 0.3s;
  }
  .chapter-card:hover { border-color: var(--border-hover); transform: translateY(-4px); box-shadow: var(--shadow-md); }
  .chapter-card:hover::before { opacity: 1; }
  .chapter-icon { font-size: 32px; margin-bottom: 16px; }
  .chapter-name { font-size: 16px; font-weight: 600; margin-bottom: 8px; letter-spacing: -0.3px; }
  .chapter-meta { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
  .chapter-tag {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 12px;
    border-radius: 100px;
    font-family: var(--mono);
  }

  /* MOCK CARD */
  .mock-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; max-width: 900px; }
  .mock-card {
    padding: 40px;
    background: linear-gradient(145deg, var(--card), var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    cursor: pointer;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }
  .mock-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--exam-color, var(--accent)), var(--accent2));
  }
  .mock-card::after {
    content: '';
    position: absolute;
    top: -100px; right: -100px;
    width: 200px; height: 200px;
    border-radius: 50%;
    background: var(--exam-color, var(--accent));
    opacity: 0.05;
    transition: all 0.5s;
  }
  .mock-card:hover { border-color: var(--border-hover); transform: translateY(-8px) scale(1.02); box-shadow: var(--shadow-lg); }
  .mock-card:hover::after { transform: scale(2); opacity: 0.08; }
  .mock-exam-badge {
    display: inline-flex;
    padding: 8px 16px;
    border-radius: 100px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.5px;
    margin-bottom: 20px;
    font-family: var(--mono);
  }
  .mock-title { font-size: 28px; font-weight: 700; margin-bottom: 12px; letter-spacing: -1px; }
  .mock-desc { font-size: 15px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 24px; }
  .mock-info { display: flex; gap: 24px; font-size: 14px; color: var(--muted); }
  .mock-info-item { display: flex; align-items: center; gap: 8px; font-weight: 500; }

  /* QUIZ */
  .quiz-wrap { max-width: 900px; margin: 0 auto; padding: 32px 24px 64px; }
  .quiz-header {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 32px;
    padding: 20px 24px;
    background: linear-gradient(135deg, var(--card), var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
  }
  .quiz-progress-bar {
    flex: 1;
    height: 8px;
    background: rgba(255,255,255,0.05);
    border-radius: 100px;
    overflow: hidden;
  }
  .quiz-progress-fill {
    height: 100%;
    border-radius: 100px;
    transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    background: linear-gradient(90deg, var(--accent2), var(--accent));
  }
  .quiz-counter { font-family: var(--mono); font-size: 14px; color: var(--text-secondary); font-weight: 500; }
  .quiz-timer {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--mono);
    font-size: 16px;
    font-weight: 600;
    padding: 10px 18px;
    background: rgba(255,107,53,0.1);
    border: 1px solid rgba(255,107,53,0.2);
    border-radius: 100px;
    color: var(--accent);
  }
  .quiz-timer.warn { color: var(--error); background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.2); animation: pulse 1s infinite; }

  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.6; } }

  .question-card {
    background: linear-gradient(145deg, var(--card), var(--surface));
    border: 1px solid var(--border);
    border-radius: var(--radius-xl);
    padding: 36px;
    margin-bottom: 24px;
    position: relative;
  }
  .question-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
  }
  .question-badges { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .badge {
    padding: 6px 14px;
    border-radius: 100px;
    font-size: 11px;
    font-weight: 700;
    font-family: var(--mono);
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .badge-easy   { background: rgba(16,185,129,0.15); color: var(--accent3); }
  .badge-medium { background: rgba(245,158,11,0.15); color: var(--warning); }
  .badge-hard   { background: rgba(255,107,53,0.15); color: var(--accent); }
  .badge-sub    { background: rgba(99,102,241,0.15); color: var(--accent2-light); }
  .badge-marks  { background: rgba(255,255,255,0.05); color: var(--text-secondary); }

  .question-text { font-size: 18px; line-height: 1.7; font-weight: 500; margin-bottom: 28px; letter-spacing: -0.3px; }

  .options-grid { display: flex; flex-direction: column; gap: 12px; }
  .option-btn {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 18px 24px;
    background: rgba(255,255,255,0.02);
    border: 2px solid var(--border);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    text-align: left;
    font-family: var(--font);
    font-size: 15px;
    color: var(--text);
    line-height: 1.5;
  }
  .option-btn:hover:not(:disabled) { border-color: var(--border-hover); background: rgba(255,255,255,0.04); transform: translateX(4px); }
  .option-btn.selected { border-color: var(--accent2); background: rgba(99,102,241,0.1); }
  .option-btn.correct { border-color: var(--accent3); background: rgba(16,185,129,0.1); }
  .option-btn.wrong { border-color: var(--error); background: rgba(239,68,68,0.08); }
  .option-btn:disabled { cursor: default; }
  .option-key {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background: rgba(255,255,255,0.05);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    flex-shrink: 0;
    font-family: var(--mono);
    transition: all 0.2s;
  }
  .option-btn.selected .option-key { background: var(--accent2); color: white; }
  .option-btn.correct .option-key  { background: var(--accent3); color: var(--bg); }
  .option-btn.wrong .option-key    { background: var(--error); color: white; }

  .explanation-box {
    margin-top: 24px;
    padding: 20px 24px;
    background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(99,102,241,0.03));
    border: 1px solid rgba(99,102,241,0.2);
    border-radius: var(--radius-md);
    font-size: 14px;
    line-height: 1.7;
    color: var(--text-secondary);
  }
  .explanation-box strong { color: var(--accent2-light); }

  .quiz-nav { display: flex; justify-content: space-between; align-items: center; margin-top: 28px; gap: 16px; }

  /* RESULT */
  .result-wrap { max-width: 800px; margin: 0 auto; padding: 60px 24px; }
  .result-hero { text-align: center; margin-bottom: 48px; }
  .result-score-ring { width: 180px; height: 180px; margin: 0 auto 32px; position: relative; }
  .result-score-ring svg { transform: rotate(-90deg); }
  .score-big {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: var(--mono);
    font-weight: 800;
    font-size: 38px;
    line-height: 1;
  }
  .score-big span { font-size: 14px; font-weight: 500; color: var(--muted); margin-top: 4px; font-family: var(--font); }
  .result-grade { font-size: 48px; font-weight: 800; letter-spacing: -3px; margin-bottom: 12px; }
  .result-msg { color: var(--text-secondary); font-size: 18px; }

  .result-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
  .result-stat {
    padding: 28px 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    text-align: center;
    transition: all 0.3s;
  }
  .result-stat:hover { border-color: var(--border-hover); transform: translateY(-2px); }
  .result-stat-val { font-size: 32px; font-weight: 800; font-family: var(--mono); letter-spacing: -1px; }
  .result-stat-label { font-size: 13px; color: var(--muted); margin-top: 6px; font-weight: 500; }

  .review-list { display: flex; flex-direction: column; gap: 12px; margin-top: 32px; }
  .review-item {
    padding: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    display: flex;
    gap: 16px;
    align-items: flex-start;
    transition: all 0.2s;
  }
  .review-item:hover { border-color: var(--border-hover); }
  .review-icon { flex-shrink: 0; margin-top: 2px; }
  .review-q { font-size: 14px; line-height: 1.6; }
  .review-ans { font-size: 12px; color: var(--muted); margin-top: 8px; }

  /* MOCK SIDEBAR */
  .mock-layout { display: flex; gap: 24px; align-items: flex-start; max-width: 1200px; margin: 0 auto; padding: 32px 24px 64px; }
  .mock-sidebar {
    width: 280px;
    flex-shrink: 0;
    position: sticky;
    top: 96px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 24px;
  }
  .mock-sidebar-title { font-size: 14px; font-weight: 600; color: var(--muted); margin-bottom: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
  .q-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 24px; }
  .q-dot {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: transparent;
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
    transition: all 0.15s;
  }
  .q-dot:hover { border-color: var(--border-hover); color: var(--text); }
  .q-dot.answered { background: rgba(16,185,129,0.15); border-color: var(--accent3); color: var(--accent3); }
  .q-dot.current  { background: rgba(99,102,241,0.2); border-color: var(--accent2); color: var(--accent2-light); }
  .q-dot.flagged  { background: rgba(245,158,11,0.12); border-color: var(--warning); color: var(--warning); }
  .mock-main { flex: 1; min-width: 0; }

  /* RESPONSIVE */
  @media (max-width: 1024px) {
    .subjects-grid { grid-template-columns: repeat(2, 1fr); }
    .stats-row { grid-template-columns: repeat(2, 1fr); }
    .mock-grid { grid-template-columns: 1fr; max-width: 100%; }
  }
  @media (min-width: 769px) {
    .hamburger { display: none !important; }
    .mobile-menu { display: none !important; }
  }
  @media (max-width: 768px) {
    .hero { padding: 32px 16px 40px; }
    .hero h1 { font-size: 28px; letter-spacing: -1px; line-height: 1.2; }
    .hero-sub { font-size: 14px; line-height: 1.6; }
    .hero-badge { font-size: 10px; padding: 6px 12px; }
    .hero-actions { flex-direction: column; gap: 10px; }
    .hero-actions .btn { width: 100%; justify-content: center; padding: 14px 20px; }
    
    .section { padding: 0 16px 40px; }
    .section-title { font-size: 20px; }
    .section-subtitle { font-size: 13px; }
    
    .nav { 
      padding: 0 12px; 
      height: 56px; 
      position: relative;
    }
    .nav-logo { font-size: 16px; }
    .nav-links { display: none !important; }
    .nav-exam-pills { display: none !important; }
    .hamburger { 
      display: flex !important;
      flex-direction: column; 
      gap: 4px; 
      padding: 8px; 
      background: transparent; 
      border: none; 
      cursor: pointer; 
      margin-left: 8px;
    }
    .hamburger span { width: 20px; height: 2px; background: var(--text); border-radius: 2px; transition: all 0.3s; display: block; }
    .hamburger.open span:nth-child(1) { transform: rotate(45deg) translate(4px, 4px); }
    .hamburger.open span:nth-child(2) { opacity: 0; }
    .hamburger.open span:nth-child(3) { transform: rotate(-45deg) translate(4px, -4px); }
    
    .mobile-menu {
      display: none;
      position: fixed;
      top: 56px;
      left: 0;
      right: 0;
      background: rgba(3,5,8,0.98);
      backdrop-filter: blur(24px);
      border-bottom: 1px solid var(--border);
      padding: 16px;
      z-index: 99;
      flex-direction: column;
      gap: 4px;
    }
    .mobile-menu.open { display: flex; }
    .mobile-menu .nav-btn { width: 100%; justify-content: flex-start; padding: 12px 16px; font-size: 14px; border-radius: var(--radius-md); }
    .mobile-menu .exam-pills { 
      display: flex; 
      flex-wrap: wrap; 
      gap: 8px; 
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .mobile-menu .exam-pill { padding: 8px 16px; font-size: 13px; flex: 1; min-width: 80px; text-align: center; justify-content: center; }
    
    .stats-row { grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 24px; }
    .stat-card { padding: 16px; }
    .stat-val { font-size: 24px; }
    .stat-label { font-size: 11px; }
    .stat-icon { width: 36px; height: 36px; margin-bottom: 10px; }
    .stat-icon svg { width: 18px; height: 18px; }
    
    .subjects-grid { grid-template-columns: 1fr; gap: 16px; }
    .subject-card { padding: 24px; }
    .subject-icon { font-size: 36px; margin-bottom: 14px; }
    .subject-name { font-size: 18px; }
    .subject-count { font-size: 12px; }
    .subject-stats { font-size: 11px; gap: 12px; }
    
    .subject-tabs { gap: 6px; overflow-x: auto; flex-wrap: nowrap; padding-bottom: 8px; -webkit-overflow-scrolling: touch; }
    .subject-tab { padding: 10px 16px; font-size: 12px; white-space: nowrap; flex-shrink: 0; }
    
    .diff-row { gap: 8px; }
    .diff-btn { padding: 8px 16px; font-size: 11px; }
    
    .chapters-grid { grid-template-columns: 1fr; gap: 12px; }
    .chapter-card { padding: 16px; }
    .chapter-icon { font-size: 20px; margin-bottom: 10px; }
    .chapter-name { font-size: 14px; }
    
    .mock-grid { gap: 16px; }
    .mock-card { padding: 24px; }
    .mock-title { font-size: 20px; }
    .mock-desc { font-size: 13px; }
    .mock-info { flex-wrap: wrap; gap: 12px; font-size: 12px; }
    .mock-info-item { gap: 6px; }
    
    .quiz-wrap { padding: 16px 12px 48px; }
    .quiz-header { padding: 12px 16px; gap: 12px; flex-wrap: wrap; }
    .quiz-timer { font-size: 14px; padding: 8px 12px; }
    .quiz-counter { font-size: 12px; }
    .question-card { padding: 16px; border-radius: var(--radius-lg); }
    .question-text { font-size: 14px; line-height: 1.5; word-break: break-word; }
    .options-grid { gap: 10px; }
    .option-btn { 
      padding: 14px 14px; 
      font-size: 13px; 
      align-items: center;
      gap: 12px;
      word-break: break-word;
      line-height: 1.4;
    }
    .option-key {
      width: 28px;
      height: 28px;
      font-size: 12px;
      flex-shrink: 0;
    }
    
    .result-wrap { padding: 32px 16px; }
    .result-stats { grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 24px; }
    .result-stat { padding: 16px 12px; }
    .result-stat-val { font-size: 24px; }
    .result-grade { font-size: 36px; }
    .result-score-ring { width: 140px; height: 140px; }
    .score-big { font-size: 28px; }
    
    .mock-layout { padding: 16px 12px 48px; gap: 16px; }
    .mock-sidebar { width: 100%; padding: 16px; }
    .q-grid { grid-template-columns: repeat(5, 1fr); gap: 6px; }
    .q-dot { width: 32px; height: 32px; font-size: 10px; }
    
    .result-stats { grid-template-columns: repeat(2, 1fr); }
    
    .main { padding-top: 56px; }
  }
`;

// ── HOOKS ─────────────────────────────────────────────────────────────────────

function useTimer(initial, running, onEnd) {
  const [time, setTime] = useState(initial);
  useEffect(() => {
    setTime(initial);
  }, [initial]);
  useEffect(() => {
    if (!running) return;
    if (time <= 0) { onEnd?.(); return; }
    const id = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [running, time, onEnd]);
  return time;
}

function fmt(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

// ── COMPONENTS ────────────────────────────────────────────────────────────────

function QuizView({ questions, onFinish, isMock = false, totalSeconds = null }) {
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [flagged, setFlagged] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const timerSecs = totalSeconds || questions.length * 60;
  const timeLeft = useTimer(timerSecs, !submitted, () => handleSubmit());

  const q = questions[cur];
  const selected = answers[cur];
  const isRevealed = revealed[cur];
  const pct = ((cur + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  function pick(i) {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [cur]: i }));
    if (!isMock) setRevealed((r) => ({ ...r, [cur]: true }));
  }

  function handleSubmit() {
    if (submitted) return;
    setSubmitted(true);
    // compute
    let correct = 0, wrong = 0, marks = 0;
    questions.forEach((q2, i) => {
      if (answers[i] === undefined) return;
      if (answers[i] === q2.correct) { correct++; marks += q2.marks; }
      else { wrong++; marks -= 1; }
    });
    onFinish({
      questions, answers, correct, wrong,
      unattempted: questions.length - correct - wrong,
      marks, total: questions.reduce((s, q2) => s + q2.marks, 0),
      timeTaken: timerSecs - timeLeft,
    });
  }

  const optLabels = ["A","B","C","D"];

  return (
    <div className={isMock ? "mock-layout" : ""} style={isMock ? { padding: "24px 24px 48px", maxWidth: 1200, margin: "0 auto" } : {}}>
      {isMock && (
        <div className="mock-sidebar">
          <div className="mock-sidebar-title">Question Map</div>
          <div className="q-grid">
            {questions.map((_, i) => (
              <button
                key={i}
                className={`q-dot${answers[i] !== undefined ? " answered" : ""}${i === cur ? " current" : ""}${flagged[i] ? " flagged" : ""}`}
                onClick={() => setCur(i)}
              >{i + 1}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: 11, color: "var(--muted)", marginBottom: 16 }}>
            <span>🟢 Answered</span><span>🟡 Flagged</span><span>🔵 Current</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>
            <strong style={{ color: "var(--text)" }}>{answeredCount}</strong> / {questions.length} answered
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleSubmit}>
            Submit Test
          </button>
        </div>
      )}

      <div className={isMock ? "mock-main" : "quiz-wrap"}>
        {/* Header */}
        <div className="quiz-header">
          <button className="btn btn-ghost btn-sm" onClick={() => onFinish(null)} style={{ padding: "6px 10px" }}>
            <Icon name="back" size={16} />
          </button>
          <div className="quiz-progress-bar">
            <div className="quiz-progress-fill" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#6C63FF,#FF6B35)" }} />
          </div>
          <span className="quiz-counter">{cur + 1} / {questions.length}</span>
          <div className={`quiz-timer${timeLeft < 60 ? " warn" : ""}`}>
            <Icon name="clock" size={14} />
            {fmt(timeLeft)}
          </div>
        </div>

        {/* Question */}
        <div className="question-card">
          <div className="question-badges">
            <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
            <span className="badge badge-sub">{q.subject}</span>
            <span className="badge badge-marks">+{q.marks} marks</span>
          </div>
          <p className="question-text">Q{cur + 1}. {q.question}</p>
          <div className="options-grid">
            {q.options.map((opt, i) => {
              let cls = "";
              if (selected === i) cls = isRevealed ? (i === q.correct ? " correct" : " wrong") : " selected";
              else if (isRevealed && i === q.correct) cls = " correct";
              return (
                <button key={i} className={`option-btn${cls}`} onClick={() => pick(i)} disabled={isRevealed}>
                  <span className="option-key">{optLabels[i]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {isRevealed && (
            <div className="explanation-box">
              <strong>Explanation:</strong> {q.explanation}
            </div>
          )}
        </div>

        {/* Nav */}
        <div className="quiz-nav">
          <button className="btn btn-ghost" onClick={() => setCur((c) => Math.max(0, c - 1))} disabled={cur === 0}>
            <Icon name="back" size={16} /> Prev
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            {isMock && (
              <button
                className={`btn btn-ghost btn-sm${flagged[cur] ? " flagged" : ""}`}
                style={{ color: flagged[cur] ? "#FFB300" : undefined, borderColor: flagged[cur] ? "#FFB300" : undefined }}
                onClick={() => setFlagged((f) => ({ ...f, [cur]: !f[cur] }))}
              >
                <Icon name="flag" size={15} /> {flagged[cur] ? "Unflag" : "Flag"}
              </button>
            )}
            {!isMock && selected !== undefined && !isRevealed && (
              <button className="btn btn-ghost btn-sm" onClick={() => setRevealed((r) => ({ ...r, [cur]: true }))}>
                <Icon name="brain" size={15} /> Reveal
              </button>
            )}
          </div>
          {cur < questions.length - 1 ? (
            <button className="btn btn-primary btn-sm" onClick={() => setCur((c) => c + 1)}>
              Next <Icon name="arrow" size={16} />
            </button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={handleSubmit}>
              <Icon name="check" size={16} /> Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultView({ result, onRetry, onHome }) {
  const { questions, answers, correct, wrong, unattempted, marks, total, timeTaken } = result;
  const pct = Math.round((correct / questions.length) * 100);
  const r = 70;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const grade = pct >= 90 ? "S" : pct >= 75 ? "A" : pct >= 60 ? "B" : pct >= 45 ? "C" : "D";
  const msgs = { S: "Outstanding! 🔥", A: "Excellent work! ⭐", B: "Good job! 👍", C: "Keep practicing 💪", D: "Don't give up! 🚀" };

  return (
    <div className="result-wrap">
      <div className="result-hero">
        <div className="result-score-ring">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
            <circle cx="80" cy="80" r={r} fill="none"
              stroke={pct >= 75 ? "#00C9A7" : pct >= 50 ? "#FFB300" : "#FF6B35"}
              strokeWidth="12" strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)" }}
            />
          </svg>
          <div className="score-big">
            {pct}%<span>Score</span>
          </div>
        </div>
        <div className="result-grade" style={{ color: pct >= 75 ? "#00C9A7" : pct >= 50 ? "#FFB300" : "#FF6B35" }}>
          Grade {grade}
        </div>
        <div className="result-msg">{msgs[grade]}</div>
      </div>

      <div className="result-stats">
        <div className="result-stat">
          <div className="result-stat-val" style={{ color: "#00C9A7" }}>{correct}</div>
          <div className="result-stat-label">Correct</div>
        </div>
        <div className="result-stat">
          <div className="result-stat-val" style={{ color: "#FF4040" }}>{wrong}</div>
          <div className="result-stat-label">Incorrect</div>
        </div>
        <div className="result-stat">
          <div className="result-stat-val" style={{ color: "var(--muted)" }}>{unattempted}</div>
          <div className="result-stat-label">Unattempted</div>
        </div>
        <div className="result-stat">
          <div className="result-stat-val">{marks}<span style={{ fontSize: 14, color: "var(--muted)" }}>/{total}</span></div>
          <div className="result-stat-label">Marks Obtained</div>
        </div>
        <div className="result-stat">
          <div className="result-stat-val" style={{ fontSize: 18 }}>{fmt(timeTaken)}</div>
          <div className="result-stat-label">Time Taken</div>
        </div>
        <div className="result-stat">
          <div className="result-stat-val">{correct > 0 ? (marks / correct).toFixed(1) : 0}</div>
          <div className="result-stat-label">Avg Marks/Q</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
        <button className="btn btn-primary" onClick={onRetry}><Icon name="zap" size={16} /> Retry</button>
        <button className="btn btn-ghost" onClick={onHome}><Icon name="home" size={16} /> Home</button>
      </div>

      <div className="section-title" style={{ fontSize: 16 }}>Question Review</div>
      <div className="review-list">
        {questions.map((q, i) => {
          const your = answers[i];
          const ok = your === q.correct;
          return (
            <div className="review-item" key={i}>
              <span className="review-icon">
                {your === undefined ? <Icon name="clock" size={18} color="var(--muted)" /> :
                  ok ? <Icon name="check" size={18} color="#00C9A7" /> :
                    <Icon name="x" size={18} color="#FF4040" />}
              </span>
              <div>
                <div className="review-q">{q.question}</div>
                <div className="review-ans">
                  Your: {your !== undefined ? q.options[your] : "—"} ·
                  Correct: <span style={{ color: "#00C9A7" }}>{q.options[q.correct]}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────

export default function App() {
  const [activeExam, setActiveExam] = useState("JEE");
  const [page, setPage] = useState("home"); // home | practice | mock | quiz | result
  const [quizState, setQuizState] = useState(null); // { questions, config }
  const [result, setResult] = useState(null);
  const [practiceConfig, setPracticeConfig] = useState({ subject: "Physics", chapter: null, difficulty: "easy" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const exam = EXAMS[activeExam];

  function startPractice(subject, chapter, difficulty) {
    const qs = getQuestions(activeExam, subject, chapter, difficulty, 10);
    setQuizState({ questions: qs, isMock: false });
    setPage("quiz");
  }

  function startMock() {
    const qs = getMockQuestions(activeExam);
    setQuizState({ questions: qs, isMock: true, totalSeconds: exam.mockDuration * 60 });
    setPage("quiz");
  }

  function handleFinish(res) {
    if (res === null) { setPage(quizState.isMock ? "mock" : "practice"); return; }
    setResult(res);
    setPage("result");
  }

  function goHome() { setPage("home"); setResult(null); setQuizState(null); }

  const subjects = Object.keys(exam.subjects);

  const currentSubject = practiceConfig.subject || subjects[0];
  const chapters = exam.subjects[currentSubject]?.chapters || [];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="content">
          {/* NAV */}
          <nav className="nav">
            <div className="nav-logo" onClick={goHome} style={{ cursor: 'pointer' }}>⚡ PrepZen</div>
            {page !== "quiz" && (
              <>
                <div className="nav-links">
                  <button className={`nav-btn${page === "home" ? " active" : ""}`} onClick={goHome}>
                    <Icon name="home" size={15} /> Home
                  </button>
                  <button className={`nav-btn${page === "practice" ? " active" : ""}`} onClick={() => setPage("practice")}>
                    <Icon name="book" size={15} /> Practice
                  </button>
                  <button className={`nav-btn${page === "mock" ? " active" : ""}`} onClick={() => setPage("mock")}>
                    <Icon name="test" size={15} /> Mock Tests
                  </button>
                </div>
                <div className="exam-pills nav-exam-pills">
                  {Object.entries(EXAMS).map(([key, val]) => (
                    <button
                      key={key}
                      className="exam-pill"
                      style={{
                        borderColor: activeExam === key ? val.color : "transparent",
                        color: activeExam === key ? val.color : "var(--muted)",
                        background: activeExam === key ? `${val.color}15` : "transparent",
                      }}
                      onClick={() => { setActiveExam(key); setPage("home"); }}
                    >{val.label}</button>
                  ))}
                </div>
                <button className={`hamburger${mobileMenuOpen ? ' open' : ''}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  <span></span>
                  <span></span>
                  <span></span>
                </button>
              </>
            )}
          </nav>
          
          {/* MOBILE MENU */}
          {page !== "quiz" && (
            <div className={`mobile-menu${mobileMenuOpen ? ' open' : ''}`}>
              <button className={`nav-btn${page === "home" ? " active" : ""}`} onClick={() => { goHome(); setMobileMenuOpen(false); }}>
                <Icon name="home" size={18} /> Home
              </button>
              <button className={`nav-btn${page === "practice" ? " active" : ""}`} onClick={() => { setPage("practice"); setMobileMenuOpen(false); }}>
                <Icon name="book" size={18} /> Practice
              </button>
              <button className={`nav-btn${page === "mock" ? " active" : ""}`} onClick={() => { setPage("mock"); setMobileMenuOpen(false); }}>
                <Icon name="test" size={18} /> Mock Tests
              </button>
              <div className="exam-pills">
                {Object.entries(EXAMS).map(([key, val]) => (
                  <button
                    key={key}
                    className="exam-pill"
                    style={{
                      borderColor: activeExam === key ? val.color : "transparent",
                      color: activeExam === key ? val.color : "var(--muted)",
                      background: activeExam === key ? `${val.color}15` : "transparent",
                    }}
                    onClick={() => { setActiveExam(key); setPage("home"); setMobileMenuOpen(false); }}
                  >{val.label}</button>
                ))}
              </div>
            </div>
          )}

          <div className="main">
            {/* ── HOME ── */}
            {page === "home" && (
              <>
                <div className="hero">
                  <div className="hero-badge">
                    <Icon name="zap" size={12} /> {exam.label} Preparation
                  </div>
                  <h1>
                    Master <span className="grad">{exam.label}</span><br />
                    One Chapter at a Time
                  </h1>
                  <p className="hero-sub">
                    Practice chapterwise questions, track your progress, and simulate real exam conditions with full-length mock tests.
                  </p>
                  <div className="hero-actions">
                    <button className="btn btn-primary" onClick={() => setPage("practice")}>
                      <Icon name="book" size={16} /> Start Practicing
                    </button>
                    <button className="btn btn-ghost" onClick={() => setPage("mock")}>
                      <Icon name="test" size={16} /> Take Mock Test
                    </button>
                  </div>

                  <div className="stats-row">
                    <div className="stat-card">
                      <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.15), rgba(255,107,53,0.05))' }}>
                        <Icon name="book" size={24} color="#FF6B35" />
                      </div>
                      <div className="stat-val">
                        {allRealQuestions.length}+
                      </div>
                      <div className="stat-label">Real JEE Questions</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05))' }}>
                        <Icon name="chart" size={24} color="#6366F1" />
                      </div>
                      <div className="stat-val">
                        {Object.values(exam.subjects).reduce((s, sub) => s + sub.chapters.length, 0)}
                      </div>
                      <div className="stat-label">Chapters Covered</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))' }}>
                        <Icon name="zap" size={24} color="#10B981" />
                      </div>
                      <div className="stat-val">3</div>
                      <div className="stat-label">Difficulty Levels</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))' }}>
                        <Icon name="clock" size={24} color="#F59E0B" />
                      </div>
                      <div className="stat-val">{exam.mockDuration}m</div>
                      <div className="stat-label">Mock Duration</div>
                    </div>
                  </div>
                </div>

                <div className="section">
                  <div className="section-header">
                    <div>
                      <div className="section-title">Subjects for {exam.label}</div>
                      <div className="section-subtitle">Choose a subject to start practicing questions</div>
                    </div>
                  </div>
                  <div className="subjects-grid">
                    {Object.entries(exam.subjects).map(([sub, data]) => {
                      const subjectIcons = { Physics: '⚡', Chemistry: '🧪', Mathematics: '📐', Biology: '🧬' };
                      const subjectColors = { Physics: '#FF6B35', Chemistry: '#10B981', Mathematics: '#6366F1', Biology: '#EC4899' };
                      const qCount = allRealQuestions.filter(q => q.subject === sub).length || data.chapters.length * 10;
                      return (
                        <div key={sub} className="subject-card"
                          style={{ "--subject-color": subjectColors[sub] || exam.color, cursor: "pointer" }}
                          onClick={() => { setPracticeConfig({ subject: sub, difficulty: "easy" }); setPage("practice"); }}
                        >
                          <div className="subject-icon">{subjectIcons[sub] || '📚'}</div>
                          <div className="subject-name">{sub}</div>
                          <div className="subject-count">{data.chapters.length} chapters • {qCount} questions</div>
                          <div className="subject-stats">
                            <div className="subject-stat"><Icon name="book" size={14} /> {data.chapters.length} Chapters</div>
                            <div className="subject-stat"><Icon name="chart" size={14} /> 3 Levels</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* ── PRACTICE ── */}
            {page === "practice" && (
              <div className="section">
                <div className="section-header">
                  <div>
                    <div className="section-title">Practice Questions</div>
                    <div className="section-subtitle">Select difficulty and chapter to begin</div>
                  </div>
                </div>
                <div className="subject-tabs">
                  {subjects.map((sub) => (
                    <button
                      key={sub}
                      className={`subject-tab${currentSubject === sub ? " active" : ""}`}
                      style={{ color: currentSubject === sub ? exam.color : undefined }}
                      onClick={() => setPracticeConfig((c) => ({ ...c, subject: sub, chapter: null }))}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
                <div className="diff-row">
                  {["easy","medium","hard"].map((diff) => (
                    <button
                      key={diff}
                      className={`diff-btn ${diff}${practiceConfig.difficulty === diff ? " active" : ""}`}
                      onClick={() => setPracticeConfig((c) => ({ ...c, difficulty: diff }))}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
                <div className="chapters-grid">
                  {chapters.map((ch, i) => {
                    const qCount = allRealQuestions.filter(q => q.subject === currentSubject && q.chapter === ch).length;
                    return (
                      <div
                        key={ch}
                        className="chapter-card"
                        style={{ "--card-accent": exam.color }}
                        onClick={() => startPractice(currentSubject, ch, practiceConfig.difficulty)}
                      >
                        <div className="chapter-icon" style={{ fontSize: 24 }}>📖</div>
                        <div className="chapter-name">{ch}</div>
                        <div className="chapter-meta">
                          <span className="chapter-tag" style={{ background: `${exam.color}15`, color: exam.color }}>
                            {qCount > 0 ? `${qCount} Qs` : '10 Qs'}
                          </span>
                          <span className="chapter-tag" style={{ background: practiceConfig.difficulty === 'easy' ? 'rgba(16,185,129,0.1)' : practiceConfig.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(255,107,53,0.1)', color: practiceConfig.difficulty === 'easy' ? '#10B981' : practiceConfig.difficulty === 'medium' ? '#F59E0B' : '#FF6B35' }}>
                            {practiceConfig.difficulty}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── MOCK ── */}
            {page === "mock" && (
              <div className="section">
                <div className="section-header">
                  <div>
                    <div className="section-title">Mock Tests</div>
                    <div className="section-subtitle">Test your knowledge with full-length practice tests</div>
                  </div>
                </div>
                <div className="mock-grid">
                  <div className="mock-card" style={{ "--exam-color": exam.color }} onClick={startMock}>
                    <div className="mock-exam-badge" style={{ background: `${exam.color}15`, color: exam.color }}>{exam.label} MOCK</div>
                    <div className="mock-title">Full Mock Test</div>
                    <div className="mock-desc">
                      Simulate real exam conditions with {exam.mockQuestions} questions across all subjects. Get detailed analysis of your performance.
                    </div>
                    <div className="mock-info">
                      <div className="mock-info-item"><Icon name="clock" size={16} /> {exam.mockDuration} min</div>
                      <div className="mock-info-item"><Icon name="test" size={16} /> {exam.mockQuestions} Qs</div>
                      <div className="mock-info-item"><Icon name="trophy" size={16} /> Detailed Analysis</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── QUIZ ── */}
            {page === "quiz" && quizState && (
              <QuizView
                questions={quizState.questions}
                onFinish={handleFinish}
                isMock={quizState.isMock}
                totalSeconds={quizState.totalSeconds}
              />
            )}

            {/* ── RESULT ── */}
            {page === "result" && result && (
              <ResultView result={result} onRetry={() => setPage(quizState.isMock ? "mock" : "practice")} onHome={goHome} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}