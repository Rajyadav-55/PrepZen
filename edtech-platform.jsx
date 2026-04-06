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

// ── QUESTION GENERATOR ────────────────────────────────────────────────────────

function generateQuestion(exam, subject, chapter, difficulty, idx) {
  const templates = {
    easy: [
      { q: `Which of the following is the SI unit related to ${chapter}?`, opts: ["Option A","Option B","Option C","Option D"], ans: 0 },
      { q: `The basic principle in ${chapter} states that:`, opts: ["Statement P","Statement Q","Statement R","Statement S"], ans: 1 },
      { q: `In ${chapter}, the formula most commonly used is:`, opts: ["F = ma","E = mc²","PV = nRT","F = qvB"], ans: idx % 4 },
    ],
    medium: [
      { q: `A problem involving ${chapter}: If x = 5 and y = 3, what is the result?`, opts: ["8","15","2","25"], ans: 0 },
      { q: `In the context of ${chapter}, which statement is INCORRECT?`, opts: ["A is always true","B depends on conditions","C is never valid","D requires further data"], ans: 2 },
      { q: `Calculate the value in a typical ${chapter} scenario when input doubles:`, opts: ["Doubles","Halves","Remains same","Quadruples"], ans: 0 },
    ],
    hard: [
      { q: `An advanced ${chapter} scenario: Given the constraints, find the optimal value.`, opts: ["2√3","3√2","√6","6"], ans: idx % 4 },
      { q: `In a complex ${chapter} experiment, the reading shows anomaly because:`, opts: ["Systematic error","Random error","Gross error","Zero error"], ans: idx % 4 },
      { q: `Derive the expression for ${chapter} under boundary conditions. The answer is:`, opts: ["λ/2","2λ","λ/4","3λ/2"], ans: (idx+1) % 4 },
    ],
  };

  const pool = templates[difficulty] || templates.medium;
  const t = pool[idx % pool.length];
  return {
    id: `${exam}-${subject}-${chapter}-${difficulty}-${idx}`,
    question: `[${chapter}] ${t.q}`,
    options: t.opts,
    correct: t.ans,
    explanation: `This question tests your understanding of ${chapter}. The correct answer follows from the fundamental principles of ${subject}.`,
    subject, chapter, difficulty, exam,
    marks: difficulty === "hard" ? 4 : difficulty === "medium" ? 3 : 2,
  };
}

function getQuestions(exam, subject, chapter, difficulty, count = 10) {
  return Array.from({ length: count }, (_, i) =>
    generateQuestion(exam, subject, chapter, difficulty, i)
  );
}

function getMockQuestions(exam) {
  const cfg = EXAMS[exam];
  const qs = [];
  const subjects = Object.keys(cfg.subjects);
  const perSubject = Math.floor(cfg.mockQuestions / subjects.length);
  subjects.forEach((sub) => {
    const chapters = cfg.subjects[sub].chapters;
    const perChapter = Math.max(1, Math.floor(perSubject / chapters.length));
    chapters.slice(0, Math.ceil(perSubject / perChapter)).forEach((ch, ci) => {
      const diff = ["easy","medium","hard"][ci % 3];
      for (let i = 0; i < perChapter && qs.length < cfg.mockQuestions; i++) {
        qs.push(generateQuestion(exam, sub, ch, diff, i));
      }
    });
  });
  return qs.slice(0, cfg.mockQuestions);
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
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0A0B0F;
    --surface: #12141A;
    --card: #1A1D27;
    --border: rgba(255,255,255,0.07);
    --text: #F0F2FF;
    --muted: #7C82A0;
    --accent: #FF6B35;
    --accent2: #6C63FF;
    --accent3: #00C9A7;
    --font: 'Sora', sans-serif;
    --mono: 'JetBrains Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font); }

  .app {
    min-height: 100vh;
    background: var(--bg);
    position: relative;
    overflow-x: hidden;
  }

  /* BG mesh */
  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background:
      radial-gradient(ellipse 60% 40% at 80% 10%, rgba(108,99,255,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 50% 50% at 10% 80%, rgba(0,201,167,0.08) 0%, transparent 60%),
      radial-gradient(ellipse 40% 40% at 50% 50%, rgba(255,107,53,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  .content { position: relative; z-index: 1; }

  /* NAV */
  .nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 64px;
    background: rgba(10,11,15,0.85);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 24px;
    gap: 8px;
    z-index: 100;
  }
  .nav-logo {
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.5px;
    background: linear-gradient(135deg, #FF6B35, #6C63FF);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-right: 16px;
    flex-shrink: 0;
  }
  .nav-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--muted);
    font-family: var(--font);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .nav-btn:hover { background: rgba(255,255,255,0.05); color: var(--text); }
  .nav-btn.active { background: rgba(255,107,53,0.12); color: #FF6B35; }

  /* EXAM PILLS */
  .exam-pills {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }
  .exam-pill {
    padding: 5px 14px;
    border-radius: 20px;
    border: 1.5px solid transparent;
    background: transparent;
    font-family: var(--font);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.3px;
  }

  /* MAIN */
  .main { padding-top: 64px; }

  /* HERO */
  .hero {
    padding: 80px 32px 60px;
    max-width: 1200px;
    margin: 0 auto;
  }
  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 14px;
    border-radius: 20px;
    background: rgba(255,107,53,0.1);
    border: 1px solid rgba(255,107,53,0.2);
    font-size: 12px;
    font-weight: 600;
    color: #FF6B35;
    letter-spacing: 0.5px;
    margin-bottom: 24px;
    text-transform: uppercase;
  }
  .hero h1 {
    font-size: clamp(36px, 5vw, 64px);
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -2px;
    margin-bottom: 20px;
  }
  .hero h1 .grad {
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .hero-sub {
    font-size: 17px;
    color: var(--muted);
    line-height: 1.6;
    max-width: 540px;
    margin-bottom: 40px;
  }
  .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }

  /* BTN */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    border-radius: 10px;
    border: none;
    font-family: var(--font);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    letter-spacing: 0.2px;
  }
  .btn-primary {
    background: linear-gradient(135deg, #FF6B35, #FF8C5A);
    color: white;
    box-shadow: 0 4px 20px rgba(255,107,53,0.3);
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(255,107,53,0.4); }
  .btn-ghost {
    background: rgba(255,255,255,0.05);
    color: var(--text);
    border: 1px solid var(--border);
  }
  .btn-ghost:hover { background: rgba(255,255,255,0.09); }
  .btn-sm { padding: 8px 16px; font-size: 13px; }
  .btn-danger { background: rgba(255,80,80,0.15); color: #FF6080; border: 1px solid rgba(255,80,80,0.2); }
  .btn-danger:hover { background: rgba(255,80,80,0.25); }

  /* STATS ROW */
  .stats-row {
    display: flex;
    gap: 16px;
    margin: 48px 0 0;
    flex-wrap: wrap;
  }
  .stat-card {
    flex: 1;
    min-width: 140px;
    padding: 20px 24px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
  }
  .stat-val {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -1px;
    font-family: var(--mono);
  }
  .stat-label { font-size: 12px; color: var(--muted); margin-top: 4px; font-weight: 500; }

  /* SECTION */
  .section {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 32px 60px;
  }
  .section-title {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.5px;
    margin-bottom: 20px;
  }

  /* PRACTICE GRID */
  .subject-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }
  .subject-tab {
    padding: 7px 16px;
    border-radius: 8px;
    border: 1.5px solid var(--border);
    background: transparent;
    font-family: var(--font);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    color: var(--muted);
  }
  .subject-tab.active {
    border-color: currentColor;
    color: var(--text);
    background: rgba(255,255,255,0.05);
  }

  .diff-row {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
  .diff-btn {
    padding: 6px 16px;
    border-radius: 6px;
    border: 1.5px solid var(--border);
    background: transparent;
    font-family: var(--font);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .diff-btn.easy.active  { border-color: #00C9A7; color: #00C9A7; background: rgba(0,201,167,0.08); }
  .diff-btn.medium.active { border-color: #FFB300; color: #FFB300; background: rgba(255,179,0,0.08); }
  .diff-btn.hard.active  { border-color: #FF6B35; color: #FF6B35; background: rgba(255,107,53,0.08); }

  .chapters-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
  }
  .chapter-card {
    padding: 16px 18px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .chapter-card::before {
    content: '';
    position: absolute;
    left: 0; top: 0; bottom: 0;
    width: 3px;
    background: var(--card-accent, #FF6B35);
    border-radius: 3px 0 0 3px;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .chapter-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
  .chapter-card:hover::before { opacity: 1; }
  .chapter-name { font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  .chapter-meta { display: flex; gap: 10px; align-items: center; }
  .chapter-tag {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: var(--mono);
  }

  /* QUIZ LAYOUT */
  .quiz-wrap {
    max-width: 900px;
    margin: 0 auto;
    padding: 24px 24px 48px;
  }
  .quiz-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 28px;
    padding: 16px 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
  }
  .quiz-progress-bar {
    flex: 1;
    height: 6px;
    background: rgba(255,255,255,0.06);
    border-radius: 3px;
    overflow: hidden;
  }
  .quiz-progress-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.4s ease;
  }
  .quiz-counter {
    font-family: var(--mono);
    font-size: 13px;
    color: var(--muted);
    white-space: nowrap;
  }
  .quiz-timer {
    display: flex;
    align-items: center;
    gap: 5px;
    font-family: var(--mono);
    font-size: 14px;
    font-weight: 500;
    padding: 6px 12px;
    background: rgba(255,107,53,0.08);
    border: 1px solid rgba(255,107,53,0.15);
    border-radius: 8px;
    color: #FF6B35;
    white-space: nowrap;
  }
  .quiz-timer.warn { color: #FF4040; background: rgba(255,64,64,0.08); border-color: rgba(255,64,64,0.15); animation: pulse 1s infinite; }

  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.6; } }

  .question-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 28px;
    margin-bottom: 16px;
  }
  .question-badges {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .badge {
    padding: 3px 10px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 600;
    font-family: var(--mono);
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }
  .badge-easy   { background: rgba(0,201,167,0.12); color: #00C9A7; }
  .badge-medium { background: rgba(255,179,0,0.12); color: #FFB300; }
  .badge-hard   { background: rgba(255,107,53,0.12); color: #FF6B35; }
  .badge-sub    { background: rgba(108,99,255,0.12); color: #9B94FF; }

  .question-text {
    font-size: 17px;
    line-height: 1.65;
    font-weight: 500;
    margin-bottom: 24px;
    letter-spacing: -0.2px;
  }

  .options-grid { display: flex; flex-direction: column; gap: 10px; }
  .option-btn {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 14px 18px;
    background: rgba(255,255,255,0.02);
    border: 1.5px solid var(--border);
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.15s;
    text-align: left;
    font-family: var(--font);
    font-size: 14px;
    color: var(--text);
    line-height: 1.5;
  }
  .option-btn:hover:not(:disabled) { border-color: rgba(255,255,255,0.18); background: rgba(255,255,255,0.04); }
  .option-btn.selected { border-color: #6C63FF; background: rgba(108,99,255,0.1); }
  .option-btn.correct { border-color: #00C9A7; background: rgba(0,201,167,0.1); }
  .option-btn.wrong { border-color: #FF4040; background: rgba(255,64,64,0.08); }
  .option-btn:disabled { cursor: default; }
  .option-key {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    background: rgba(255,255,255,0.05);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    flex-shrink: 0;
    font-family: var(--mono);
  }
  .option-btn.selected .option-key { background: #6C63FF; color: white; }
  .option-btn.correct .option-key  { background: #00C9A7; color: #0A0B0F; }
  .option-btn.wrong .option-key    { background: #FF4040; color: white; }

  .explanation-box {
    margin-top: 16px;
    padding: 16px 18px;
    background: rgba(108,99,255,0.06);
    border: 1px solid rgba(108,99,255,0.15);
    border-radius: 10px;
    font-size: 13.5px;
    line-height: 1.6;
    color: #B8B4FF;
  }
  .explanation-box strong { color: #9B94FF; }

  .quiz-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    gap: 12px;
  }

  /* RESULT */
  .result-wrap {
    max-width: 720px;
    margin: 0 auto;
    padding: 48px 24px;
  }
  .result-hero {
    text-align: center;
    margin-bottom: 40px;
  }
  .result-score-ring {
    width: 160px;
    height: 160px;
    margin: 0 auto 24px;
    position: relative;
  }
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
    font-size: 32px;
    line-height: 1;
  }
  .score-big span { font-size: 13px; font-weight: 500; color: var(--muted); margin-top: 2px; font-family: var(--font); }
  .result-grade {
    font-size: 40px;
    font-weight: 800;
    letter-spacing: -2px;
    margin-bottom: 8px;
  }
  .result-msg { color: var(--muted); font-size: 15px; }

  .result-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 32px;
  }
  .result-stat {
    padding: 20px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    text-align: center;
  }
  .result-stat-val {
    font-size: 26px;
    font-weight: 800;
    font-family: var(--mono);
    letter-spacing: -1px;
  }
  .result-stat-label { font-size: 12px; color: var(--muted); margin-top: 4px; font-weight: 500; }

  .review-list { display: flex; flex-direction: column; gap: 10px; margin-top: 24px; }
  .review-item {
    padding: 14px 16px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 10px;
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .review-icon { flex-shrink: 0; margin-top: 2px; }
  .review-q { font-size: 13.5px; line-height: 1.5; }
  .review-ans { font-size: 12px; color: var(--muted); margin-top: 4px; }

  /* MOCK PANEL */
  .mock-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }
  .mock-card {
    padding: 24px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 16px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .mock-card::after {
    content: '';
    position: absolute;
    top: -40px; right: -40px;
    width: 100px; height: 100px;
    border-radius: 50%;
    background: var(--exam-color, #FF6B35);
    opacity: 0.06;
  }
  .mock-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.3); }
  .mock-exam-badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.5px;
    margin-bottom: 14px;
    font-family: var(--mono);
  }
  .mock-title { font-size: 18px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.3px; }
  .mock-info { display: flex; gap: 16px; font-size: 13px; color: var(--muted); margin-top: 12px; }
  .mock-info-item { display: flex; align-items: center; gap: 5px; }

  /* MOCK SIDEBAR */
  .mock-layout { display: flex; gap: 16px; align-items: flex-start; }
  .mock-sidebar {
    width: 260px;
    flex-shrink: 0;
    position: sticky;
    top: 80px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
  }
  .mock-sidebar-title { font-size: 13px; font-weight: 600; color: var(--muted); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
  .q-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
    margin-bottom: 16px;
  }
  .q-dot {
    width: 36px;
    height: 36px;
    border-radius: 6px;
    border: 1.5px solid var(--border);
    background: transparent;
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
    transition: all 0.12s;
  }
  .q-dot:hover { border-color: rgba(255,255,255,0.2); color: var(--text); }
  .q-dot.answered { background: rgba(0,201,167,0.15); border-color: #00C9A7; color: #00C9A7; }
  .q-dot.current  { background: rgba(108,99,255,0.2); border-color: #6C63FF; color: #9B94FF; }
  .q-dot.flagged  { background: rgba(255,179,0,0.12); border-color: #FFB300; color: #FFB300; }
  .mock-main { flex: 1; min-width: 0; }

  /* RESPONSIVE */
  @media (max-width: 768px) {
    .hero { padding: 48px 20px 40px; }
    .section { padding: 0 20px 48px; }
    .result-stats { grid-template-columns: repeat(2, 1fr); }
    .mock-layout { flex-direction: column; }
    .mock-sidebar { width: 100%; position: static; }
    .nav { padding: 0 16px; gap: 4px; }
    .nav-logo { font-size: 16px; }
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
            <span className="badge" style={{ background: "rgba(255,255,255,0.04)", color: "var(--muted)" }}>+{q.marks} marks</span>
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
                className="btn btn-ghost btn-sm"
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
  const [practiceConfig, setPracticeConfig] = useState({ subject: null, chapter: null, difficulty: "easy" });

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
  if (!practiceConfig.subject) setPracticeConfig((c) => ({ ...c, subject: subjects[0] }));

  const currentSubject = practiceConfig.subject || subjects[0];
  const chapters = exam.subjects[currentSubject]?.chapters || [];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="content">
          {/* NAV */}
          <nav className="nav">
            <div className="nav-logo">⚡ PrepZen</div>
            {page !== "quiz" && (
              <>
                <button className={`nav-btn${page === "home" ? " active" : ""}`} onClick={goHome}>
                  <Icon name="home" size={15} /> Home
                </button>
                <button className={`nav-btn${page === "practice" ? " active" : ""}`} onClick={() => setPage("practice")}>
                  <Icon name="book" size={15} /> Practice
                </button>
                <button className={`nav-btn${page === "mock" ? " active" : ""}`} onClick={() => setPage("mock")}>
                  <Icon name="test" size={15} /> Mock Tests
                </button>
              </>
            )}
            <div className="exam-pills" style={{ marginLeft: "auto" }}>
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
          </nav>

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
                      <div className="stat-val" style={{ color: exam.color }}>
                        {Object.values(exam.subjects).reduce((s, sub) => s + sub.chapters.length, 0)}
                      </div>
                      <div className="stat-label">Chapters Covered</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-val" style={{ color: exam.accent }}>3</div>
                      <div className="stat-label">Difficulty Levels</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-val">{exam.mockQuestions}</div>
                      <div className="stat-label">Questions per Mock</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-val">{exam.mockDuration}m</div>
                      <div className="stat-label">Mock Duration</div>
                    </div>
                  </div>
                </div>

                {/* Subject cards */}
                <div className="section">
                  <div className="section-title">Subjects for {exam.label}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
                    {Object.entries(exam.subjects).map(([sub, data]) => (
                      <div key={sub} className="mock-card"
                        style={{ "--exam-color": exam.color, cursor: "pointer" }}
                        onClick={() => { setPracticeConfig({ subject: sub, difficulty: "easy" }); setPage("practice"); }}
                      >
                        <div className="mock-exam-badge" style={{ background: `${exam.color}18`, color: exam.color }}>{exam.label}</div>
                        <div className="mock-title">{sub}</div>
                        <div style={{ fontSize: 13, color: "var(--muted)" }}>{data.chapters.length} chapters</div>
                        <div className="mock-info">
                          <span className="mock-info-item"><Icon name="book" size={13} /> {data.chapters.length * 10} Questions</span>
                          <span className="mock-info-item"><Icon name="chart" size={13} /> 3 difficulty levels</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── PRACTICE ── */}
            {page === "practice" && (
              <div className="section" style={{ paddingTop: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                  <button className="btn btn-ghost btn-sm" onClick={goHome}><Icon name="back" size={16} /></button>
                  <h2 className="section-title" style={{ margin: 0 }}>Chapterwise Practice</h2>
                </div>

                {/* Subject tabs */}
                <div className="subject-tabs">
                  {subjects.map((sub) => (
                    <button
                      key={sub}
                      className={`subject-tab${currentSubject === sub ? " active" : ""}`}
                      style={currentSubject === sub ? { color: exam.color, borderColor: exam.color } : {}}
                      onClick={() => setPracticeConfig((c) => ({ ...c, subject: sub }))}
                    >{sub}</button>
                  ))}
                </div>

                {/* Difficulty */}
                <div className="diff-row">
                  {["easy","medium","hard"].map((d) => (
                    <button
                      key={d}
                      className={`diff-btn ${d}${practiceConfig.difficulty === d ? " active" : ""}`}
                      onClick={() => setPracticeConfig((c) => ({ ...c, difficulty: d }))}
                    >{d}</button>
                  ))}
                </div>

                <div className="chapters-grid">
                  {chapters.map((ch) => (
                    <div
                      key={ch}
                      className="chapter-card"
                      style={{ "--card-accent": exam.color }}
                      onClick={() => startPractice(currentSubject, ch, practiceConfig.difficulty)}
                    >
                      <div className="chapter-name">{ch}</div>
                      <div className="chapter-meta">
                        <span className={`chapter-tag badge-${practiceConfig.difficulty}`}
                          style={{
                            background: practiceConfig.difficulty === "easy" ? "rgba(0,201,167,0.1)" :
                              practiceConfig.difficulty === "medium" ? "rgba(255,179,0,0.1)" : "rgba(255,107,53,0.1)",
                            color: practiceConfig.difficulty === "easy" ? "#00C9A7" :
                              practiceConfig.difficulty === "medium" ? "#FFB300" : "#FF6B35"
                          }}>
                          {practiceConfig.difficulty}
                        </span>
                        <span style={{ fontSize: 12, color: "var(--muted)" }}>10 Qs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── MOCK ── */}
            {page === "mock" && (
              <div className="section" style={{ paddingTop: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                  <button className="btn btn-ghost btn-sm" onClick={goHome}><Icon name="back" size={16} /></button>
                  <h2 className="section-title" style={{ margin: 0 }}>Mock Tests</h2>
                </div>
                <div className="mock-grid">
                  {[
                    { title: `${exam.label} Full Mock Test`, desc: "Complete exam simulation", type: "Full" },
                    { title: `${exam.label} Half Mock Test`, desc: "Practice half the questions", type: "Half" },
                    { title: `${exam.label} Speed Test`, desc: "30 questions, 30 minutes", type: "Speed" },
                  ].map((m, i) => (
                    <div key={i} className="mock-card" style={{ "--exam-color": exam.color }}
                      onClick={startMock}>
                      <div className="mock-exam-badge" style={{ background: `${exam.color}18`, color: exam.color }}>{m.type}</div>
                      <div className="mock-title">{m.title}</div>
                      <div style={{ fontSize: 13, color: "var(--muted)" }}>{m.desc}</div>
                      <div className="mock-info">
                        <span className="mock-info-item"><Icon name="clock" size={13} />{exam.mockDuration} min</span>
                        <span className="mock-info-item"><Icon name="test" size={13} />{exam.mockQuestions} Qs</span>
                        <span className="mock-info-item"><Icon name="star" size={13} color="#FFB300" />All subjects</span>
                      </div>
                      <div style={{ marginTop: 16 }}>
                        <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); startMock(); }}>
                          Start Test <Icon name="arrow" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── QUIZ ── */}
            {page === "quiz" && quizState && (
              <QuizView
                questions={quizState.questions}
                isMock={quizState.isMock}
                totalSeconds={quizState.totalSeconds}
                onFinish={handleFinish}
              />
            )}

            {/* ── RESULT ── */}
            {page === "result" && result && (
              <ResultView
                result={result}
                onRetry={() => {
                  const qs = quizState.isMock
                    ? getMockQuestions(activeExam)
                    : quizState.questions;
                  setQuizState((q) => ({ ...q, questions: qs }));
                  setPage("quiz");
                  setResult(null);
                }}
                onHome={goHome}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
