/**
 * =========================================================================
 * PORTFOLIO APPLICATION LOGIC — APPLE / GOOGLE MODERN BENTO UI
 * =========================================================================
 * Manages rendering of dynamic data, multi-color achievement cards,
 * dual-email consultation contact, Campus Diaries gallery + lightbox,
 * publication filtering/BibTeX, spotlight hover effects, and theme toggle.
 */

const COLOR_THEMES = {
  indigo: {
    card: 'accent-indigo',
    iconBox: 'bg-blue-500/15 border-blue-400/35 text-blue-700 dark:text-blue-200 dark:shadow-[0_0_16px_rgba(59,130,246,0.35)]',
    pill: 'bg-blue-500/12 text-blue-800 dark:text-blue-200 border-blue-400/30',
    issuer: 'text-blue-700/90 dark:text-blue-300',
    dot: 'bg-blue-500/80',
    bar: 'linear-gradient(90deg, #60a5fa, #38bdf8, transparent)',
    wave: '#3b82f6'
  },
  amber: {
    card: 'accent-amber',
    iconBox: 'bg-amber-500/15 border-amber-400/35 text-amber-800 dark:text-amber-200 dark:shadow-[0_0_16px_rgba(245,158,11,0.35)]',
    pill: 'bg-amber-500/12 text-amber-900 dark:text-amber-200 border-amber-400/30',
    issuer: 'text-amber-800/90 dark:text-amber-300',
    dot: 'bg-amber-600/80',
    bar: 'linear-gradient(90deg, #fbbf24, #f59e0b, transparent)',
    wave: '#f59e0b'
  },
  rose: {
    card: 'accent-rose',
    iconBox: 'bg-fuchsia-500/15 border-pink-400/35 text-rose-700 dark:text-pink-200 dark:shadow-[0_0_16px_rgba(232,121,249,0.35)]',
    pill: 'bg-rose-500/12 text-rose-800 dark:text-pink-200 border-pink-400/30',
    issuer: 'text-rose-700/90 dark:text-pink-300',
    dot: 'bg-rose-500/80',
    bar: 'linear-gradient(90deg, #f472b6, #e879f9, transparent)',
    wave: '#ec4899'
  },
  emerald: {
    card: 'accent-emerald',
    iconBox: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-700 dark:text-emerald-200 dark:shadow-[0_0_16px_rgba(16,185,129,0.35)]',
    pill: 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 border-emerald-400/30',
    issuer: 'text-emerald-700/90 dark:text-emerald-300',
    dot: 'bg-emerald-600/80',
    bar: 'linear-gradient(90deg, #34d399, #10b981, transparent)',
    wave: '#10b981'
  },
  violet: {
    card: 'accent-violet',
    iconBox: 'bg-violet-500/15 border-violet-400/35 text-violet-700 dark:text-violet-200 dark:shadow-[0_0_16px_rgba(139,92,246,0.35)]',
    pill: 'bg-violet-500/12 text-violet-800 dark:text-violet-200 border-violet-400/30',
    issuer: 'text-violet-700/90 dark:text-violet-300',
    dot: 'bg-violet-500/80',
    bar: 'linear-gradient(90deg, #a78bfa, #8b5cf6, transparent)',
    wave: '#8b5cf6'
  },
  cyan: {
    card: 'accent-cyan',
    iconBox: 'bg-teal-500/15 border-teal-400/35 text-sky-700 dark:text-teal-200 dark:shadow-[0_0_16px_rgba(45,212,191,0.35)]',
    pill: 'bg-teal-500/12 text-sky-800 dark:text-teal-200 border-teal-400/30',
    issuer: 'text-sky-700/90 dark:text-teal-300',
    dot: 'bg-sky-600/80',
    bar: 'linear-gradient(90deg, #2dd4bf, #22d3ee, transparent)',
    wave: '#14b8a6'
  },
  fuchsia: {
    card: 'accent-fuchsia',
    iconBox: 'bg-fuchsia-500/15 border-fuchsia-400/35 text-pink-800 dark:text-fuchsia-200 dark:shadow-[0_0_16px_rgba(217,70,239,0.35)]',
    pill: 'bg-fuchsia-500/12 text-pink-900 dark:text-fuchsia-200 border-fuchsia-400/30',
    issuer: 'text-pink-800/90 dark:text-fuchsia-300',
    dot: 'bg-pink-600/80',
    bar: 'linear-gradient(90deg, #e879f9, #d946ef, transparent)',
    wave: '#d946ef'
  },
  orange: {
    card: 'accent-orange',
    iconBox: 'bg-orange-500/15 border-orange-400/35 text-orange-800 dark:text-orange-200 dark:shadow-[0_0_16px_rgba(249,115,22,0.35)]',
    pill: 'bg-orange-500/12 text-orange-900 dark:text-orange-200 border-orange-400/30',
    issuer: 'text-orange-800/90 dark:text-orange-300',
    dot: 'bg-orange-500/80',
    bar: 'linear-gradient(90deg, #fb923c, #f97316, transparent)',
    wave: '#f97316'
  },
  teal: {
    card: 'accent-teal',
    iconBox: 'bg-teal-500/15 border-teal-400/35 text-teal-700 dark:text-teal-200 dark:shadow-[0_0_16px_rgba(20,184,166,0.35)]',
    pill: 'bg-teal-500/12 text-teal-800 dark:text-teal-200 border-teal-400/30',
    issuer: 'text-teal-700/90 dark:text-teal-300',
    dot: 'bg-teal-600/80',
    bar: 'linear-gradient(90deg, #5eead4, #14b8a6, transparent)',
    wave: '#0d9488'
  }
};

const COLOR_ORDER = ['indigo', 'amber', 'rose', 'emerald', 'violet', 'cyan', 'fuchsia', 'orange', 'teal'];

// Crisp inline brand SVGs (Lucide v1 removed brand icons like GitHub & LinkedIn)
const BRAND_SVGS = {
  github: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.387.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.085 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
  linkedin: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  twitter: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  kaggle: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.285.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358"/></svg>`,
  huggingface: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="11.5" r="8.5"/><circle cx="9.2" cy="9.8" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="9.8" r="1" fill="currentColor" stroke="none"/><path d="M8.8 13.6c.9 1.3 2.1 1.9 3.2 1.9s2.3-.6 3.2-1.9"/><path d="M4.2 15.8c-.8.4-1.2 1.3-.9 2.2.3.8 1.2 1.4 2.2 1.2l2.1-.5"/><path d="M19.8 15.8c.8.4 1.2 1.3.9 2.2-.3.8-1.2 1.4-2.2 1.2l-2.1-.5"/></svg>`
};

function renderSocialIcon(iconName) {
  const key = (iconName || '').toLowerCase();
  if (BRAND_SVGS[key]) return BRAND_SVGS[key];
  return `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i>`;
}

function getColorTheme(colorName, fallbackIdx = 0) {
  if (colorName && COLOR_THEMES[colorName]) return COLOR_THEMES[colorName];
  return COLOR_THEMES[COLOR_ORDER[fallbackIdx % COLOR_ORDER.length]];
}

// Contextual Blurred Backdrop Image & Giant Emblem Mapper (for Every Block)
function getContextualBackdrop(text = '', fallback = 'assets/img/blocks/bg-research-pillars.webp') {
  const s = String(text || '').toLowerCase();
  if (s.includes('brain') || s.includes('tumor') || s.includes('mri') || s.includes('cnn')) {
    return { src: 'assets/img/blocks/bg-brain-mri.webp', photo: false };
  }
  if (s.includes('6g') || s.includes('6-g') || s.includes('wireless') || s.includes('networking')) {
    return { src: 'assets/img/blocks/bg-6g-network.webp', photo: false };
  }
  if (s.includes('hospital') || s.includes('patient') || s.includes('hashmap') || s.includes('trie') || s.includes('dbms')) {
    return { src: 'assets/img/blocks/bg-dbms-trie.webp', photo: false };
  }
  if (s.includes('edtech') || s.includes('adaptive') || s.includes('quiz')) {
    return { src: 'assets/img/blocks/bg-edtech.webp', photo: false };
  }
  if (s.includes('distributed') || s.includes('iisc') || s.includes('cluster') || s.includes('complexity')) {
    return { src: 'assets/img/blocks/bg-distributed.webp', photo: false };
  }
  if (s.includes('machine learning') || s.includes('ai & ml') || s.includes('neural') || s.includes('artificial intelligence') || s.includes('deep learning') || s.includes('pace') || s.includes('compilers education')) {
    return { src: 'assets/img/blocks/bg-ai-neural.webp', photo: false };
  }
  if (s.includes('math') || s.includes('calculus') || s.includes('linear algebra') || s.includes('ramanujan') || s.includes('prmo') || s.includes('star ta') || s.includes('teaching')) {
    return { src: 'assets/img/blocks/bg-math-matrix.webp', photo: false };
  }
  if (s.includes('core computer') || s.includes('operating') || s.includes('architecture') || s.includes('systems')) {
    return { src: 'assets/img/blocks/bg-systems-arch.webp', photo: false };
  }
  if (s.includes('web') || s.includes('framework') || s.includes('react') || s.includes('django')) {
    return { src: 'assets/img/blocks/bg-web-stack.webp', photo: false };
  }
  if (s.includes('developer tools') || s.includes('docker') || s.includes('cloud') || s.includes('linux')) {
    return { src: 'assets/img/blocks/bg-devops-cloud.webp', photo: false };
  }
  if (s.includes('physics') || s.includes('nsep') || s.includes('kvpy') || s.includes('science') || s.includes('jso') || s.includes('intermediate')) {
    return { src: 'assets/img/blocks/bg-physics-science.webp', photo: false };
  }
  if (s.includes('programming') || s.includes('cse') || s.includes('computer science') || s.includes('matriculation')) {
    return { src: 'assets/img/blocks/bg-code-cse.webp', photo: false };
  }
  if (s.includes('iit madras') || s.includes('iitm') || s.includes('department rank')) {
    return { src: 'assets/img/campus-diaries/campus-09-innovation-hub-night.webp', photo: true };
  }
  return { src: fallback, photo: false };
}

function getAwardGiantEmblem(award) {
  const t = ((award && award.title) || '').toLowerCase();
  if (t.includes('department rank 3')) return { text: '3', size: 'text-[8.5rem] sm:text-[9.5rem]' };
  if (t.includes('star ta')) return { text: '★', size: 'text-[7.5rem] sm:text-[8.5rem]' };
  if (t.includes('jee advanced')) return { text: '117', size: 'text-[6.2rem] sm:text-[7rem]' };
  if (t.includes('jee mains')) return { text: '87', size: 'text-[7.2rem] sm:text-[8rem]' };
  if (t.includes('kvpy')) return { text: '162', size: 'text-[6.2rem] sm:text-[7rem]' };
  if (t.includes('6g')) return { text: '6G', size: 'text-[7rem] sm:text-[7.8rem]' };
  if (t.includes('ramanujan')) return { text: 'Σ', size: 'text-[8rem] sm:text-[9rem]' };
  if (t.includes('physics') || t.includes('nsep')) return { text: '1%', size: 'text-[6.8rem] sm:text-[7.6rem]' };
  if (t.includes('junior science') || t.includes('jso')) return { text: 'JSO', size: 'text-[5.5rem] sm:text-[6.2rem]' };
  return { text: '★', size: 'text-[7rem]' };
}

function renderBgLayers(bg, giantEmblem = null, giantColor = '#60a5fa') {
  const imgTag = bg && bg.src
    ? `<img src="${bg.src}" alt="" aria-hidden="true" loading="lazy" decoding="async" class="block-bg-media ${bg.photo ? 'block-bg-photo' : ''}" /><div class="block-bg-scrim" aria-hidden="true"></div>`
    : '';
  const giantTag = giantEmblem
    ? `<span class="block-bg-giant ${giantEmblem.size}" style="color: ${giantColor};" aria-hidden="true">${giantEmblem.text}</span>`
    : '';
  return imgTag + giantTag;
}

document.addEventListener('DOMContentLoaded', () => {
  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocalHost) {
    try {
      const customData = localStorage.getItem('custom_portfolio_data');
      if (customData) {
        const parsed = JSON.parse(customData);
        if (parsed.dataVersion && parsed.dataVersion === PORTFOLIO_DATA.dataVersion) {
          Object.assign(PORTFOLIO_DATA, parsed);
        } else {
          localStorage.removeItem('custom_portfolio_data');
        }
      }
    } catch (e) {
      console.warn("Using default PORTFOLIO_DATA configuration", e);
    }
  } else {
    try {
      localStorage.removeItem('custom_portfolio_data');
    } catch (e) {}
  }

  // Initialize Theme (defaults to Obsidian Dark Mode unless user chose Light)
  initTheme();

  // Render All Content from PORTFOLIO_DATA
  renderPersonal();
  renderJourneyRibbon();
  renderAchievementsShowcase();
  renderNews();
  renderPublications();
  renderResume();
  renderCourseworkMatrix();
  renderGallery();
  renderContact();

  // Initialize Interactive Handlers
  initNav();
  initScrollProgress();
  initScrollColorMorph();
  initScrollReveal();
  initSpotlightCards();
  init3DGlassTilt();
  initPublicationFilters();
  initGalleryFilters();
  initLightbox();
  initContactForm();
  initCommandPalette();
  initPdfViewer();
  initVisitorGateAndTracking(isLocalHost);

  // Show Owner Portal link only if running locally on owner's computer
  if (isLocalHost) {
    const adminLink = document.getElementById('owner-portal-link');
    if (adminLink) adminLink.classList.remove('hidden');
  }

  // Setup Admin Shortcut: Ctrl + Shift + A (Active on owner's machine)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      if (isLocalHost) {
        e.preventDefault();
        window.location.href = 'admin.html';
      }
    }
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
});

/* =========================================================================
   1. Theme Switcher (Obsidian Dark / Warm Alabaster Light)
   ========================================================================= */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleMobile = document.getElementById('theme-toggle-mobile');

  const savedTheme = localStorage.getItem('theme') || 'dark';

  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    if (window.updateScrollColorTheme) window.updateScrollColorTheme();
    if (window.lucide) window.lucide.createIcons();
  };

  if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
  if (themeToggleMobile) themeToggleMobile.addEventListener('click', toggleTheme);
}

/* =========================================================================
   2. Navigation, Mobile Drawer, Scroll Progress & Reveal Animations
   ========================================================================= */
function initNav() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle('hidden');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });

    // Close mobile menu when tapping outside the nav
    document.addEventListener('click', (e) => {
      if (!mobileMenu.classList.contains('hidden') && !e.target.closest('nav')) {
        mobileMenu.classList.add('hidden');
      }
    });
  }

  const sections = document.querySelectorAll('section[id]');
  const updateActiveNav = () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 150;
      const sectionId = current.getAttribute('id');
      const targetLinks = document.querySelectorAll(`.nav-link[href="#${sectionId}"]`);

      targetLinks.forEach(targetLink => {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          targetLink.classList.add('nav-pill-active', 'font-semibold');
        } else {
          targetLink.classList.remove('nav-pill-active', 'font-semibold');
        }
      });
    });
  };

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();
}

function initScrollProgress() {
  const progressBar = document.getElementById('scroll-progress');
  if (!progressBar) return;

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

/* =========================================================================
   2B. Interactive Scroll-Driven Atmospheric Color Morphing
   Smoothly interpolates canvas, aurora glows, and accent hues across chapters
   ========================================================================= */
const SCROLL_MOODS = [
  {
    id: 'hero',
    label: 'Glacier · Intro',
    light: { bg: [226, 234, 246], orb1: [92, 138, 212],  orb2: [146, 174, 228], accent: [29, 78, 216] },
    dark:  { bg: [7, 10, 18],     orb1: [36, 78, 158],   orb2: [58, 104, 182],  accent: [96, 165, 250] }
  },
  {
    id: 'about',
    label: 'Iris · About',
    light: { bg: [232, 228, 246], orb1: [134, 118, 206], orb2: [176, 160, 226], accent: [79, 68, 176] },
    dark:  { bg: [11, 9, 20],     orb1: [78, 60, 156],   orb2: [108, 86, 182],  accent: [167, 139, 250] }
  },
  {
    id: 'achievements',
    label: 'Champagne · Honors',
    light: { bg: [242, 234, 216], orb1: [204, 156, 86],  orb2: [224, 186, 128], accent: [152, 98, 24] },
    dark:  { bg: [16, 12, 8],     orb1: [142, 98, 34],   orb2: [172, 124, 58],  accent: [228, 178, 92] }
  },
  {
    id: 'publications',
    label: 'Fjord · Research',
    light: { bg: [222, 239, 240], orb1: [72, 164, 170],  orb2: [126, 196, 200], accent: [13, 100, 94] },
    dark:  { bg: [6, 14, 16],     orb1: [18, 106, 112],  orb2: [38, 134, 138],  accent: [94, 234, 212] }
  },
  {
    id: 'resume',
    label: 'Terracotta · CV',
    light: { bg: [242, 228, 230], orb1: [198, 120, 128], orb2: [220, 158, 154], accent: [162, 66, 78] },
    dark:  { bg: [17, 10, 12],    orb1: [132, 52, 64],   orb2: [162, 78, 88],   accent: [236, 136, 148] }
  },
  {
    id: 'gallery',
    label: 'Forest Sage · Campus',
    light: { bg: [224, 239, 228], orb1: [86, 168, 126],  orb2: [142, 198, 162], accent: [30, 104, 70] },
    dark:  { bg: [7, 15, 11],     orb1: [26, 104, 68],   orb2: [52, 134, 94],   accent: [110, 231, 183] }
  },
  {
    id: 'contact',
    label: 'Twilight · Contact',
    light: { bg: [226, 232, 244], orb1: [102, 136, 196], orb2: [190, 168, 142], accent: [36, 76, 144] },
    dark:  { bg: [8, 12, 20],     orb1: [42, 72, 132],   orb2: [112, 92, 68],   accent: [147, 197, 253] }
  }
];

let currentMoodIndex = 0;

function lerpRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

function initScrollColorMorph() {
  let rafId = null;
  const moodLabel = document.getElementById('scroll-mood-label');

  const applyScrollColors = () => {
    rafId = null;
    const isDark = document.documentElement.classList.contains('dark');
    const modeKey = isDark ? 'dark' : 'light';

    // Collect vertical focal anchors of each mood section
    const points = SCROLL_MOODS.map((mood, idx) => {
      const el = document.getElementById(mood.id);
      const y = el ? el.offsetTop : idx * 900;
      return { y, mood, idx };
    });

    const focusY = window.scrollY + window.innerHeight * 0.35;

    let fromIdx = 0;
    let toIdx = 0;
    let t = 0;

    if (focusY <= points[0].y) {
      fromIdx = toIdx = 0;
      t = 0;
    } else if (focusY >= points[points.length - 1].y) {
      fromIdx = toIdx = points.length - 1;
      t = 0;
    } else {
      for (let i = 0; i < points.length - 1; i++) {
        if (focusY >= points[i].y && focusY <= points[i + 1].y) {
          fromIdx = i;
          toIdx = i + 1;
          const span = Math.max(1, points[i + 1].y - points[i].y);
          const rawT = Math.min(1, Math.max(0, (focusY - points[i].y) / span));
          // Smoothstep easing for organic, gallery-like color transitions
          t = rawT * rawT * (3 - 2 * rawT);
          break;
        }
      }
    }

    const fromPalette = points[fromIdx].mood[modeKey];
    const toPalette = points[toIdx].mood[modeKey];

    const bg = lerpRgb(fromPalette.bg, toPalette.bg, t);
    const orb1 = lerpRgb(fromPalette.orb1, toPalette.orb1, t);
    const orb2 = lerpRgb(fromPalette.orb2, toPalette.orb2, t);
    const accent = lerpRgb(fromPalette.accent, toPalette.accent, t);

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--dyn-bg', `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`);
    rootStyle.setProperty('--dyn-orb-1', `rgb(${orb1[0]}, ${orb1[1]}, ${orb1[2]})`);
    rootStyle.setProperty('--dyn-orb-2', `rgb(${orb2[0]}, ${orb2[1]}, ${orb2[2]})`);
    rootStyle.setProperty('--dyn-accent', `rgb(${accent[0]}, ${accent[1]}, ${accent[2]})`);
    rootStyle.setProperty('--dyn-accent-rgb', `${accent[0]}, ${accent[1]}, ${accent[2]}`);

    // Dynamically tint the mobile browser address/status bar (Android Chrome & iOS Safari)
    const themeMeta = document.getElementById('dynamic-theme-color');
    if (themeMeta) {
      const hex = '#' + bg.map(v => v.toString(16).padStart(2, '0')).join('');
      themeMeta.setAttribute('content', hex);
    }

    const activeIdx = t > 0.5 ? toIdx : fromIdx;
    currentMoodIndex = activeIdx;
    if (moodLabel && SCROLL_MOODS[activeIdx]) {
      moodLabel.textContent = SCROLL_MOODS[activeIdx].label;
    }
  };

  const scheduleUpdate = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(applyScrollColors);
    }
  };

  window.updateScrollColorTheme = applyScrollColors;
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  applyScrollColors();
}

window.scrollToNextChapter = function() {
  const nextIdx = (currentMoodIndex + 1) % SCROLL_MOODS.length;
  const target = document.getElementById(SCROLL_MOODS[nextIdx].id);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal-up');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

  targets.forEach(el => observer.observe(el));
}

function initSpotlightCards() {
  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.bento-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  }, { passive: true });
}

/* =========================================================================
   3. Render Personal & Bio Information
   ========================================================================= */
function renderPersonal() {
  const p = PORTFOLIO_DATA.personal;
  if (!p) return;

  const logoName = document.getElementById('logo-name');
  if (logoName) logoName.textContent = p.name;

  const heroName = document.getElementById('hero-name');
  const heroTitle = document.getElementById('hero-title');
  const heroAffiliation = document.getElementById('hero-affiliation');
  const heroLocation = document.getElementById('hero-location');
  const heroBio = document.getElementById('hero-bio');
  const heroAvatar = document.getElementById('hero-avatar');
  const heroSocials = document.getElementById('hero-social-links');
  const contactSocials = document.getElementById('contact-social-links');
  const scholarLink = document.getElementById('scholar-profile-link');

  if (heroName && p.name) {
    const parts = p.name.trim().split(/\s+/);
    if (parts.length >= 4) {
      const splitIdx = parts.length - 2;
      heroName.innerHTML = `${parts.slice(0, splitIdx).join(' ')} <span class="gradient-text">${parts.slice(splitIdx).join(' ')}</span>`;
    } else if (parts.length > 1) {
      const last = parts.pop();
      heroName.innerHTML = `${parts.join(' ')} <span class="gradient-text">${last}</span>`;
    } else {
      heroName.textContent = p.name;
    }
  }

  if (heroTitle) heroTitle.textContent = p.title;
  if (heroAffiliation) heroAffiliation.textContent = `${p.affiliation} • ${p.institution}`;
  if (heroLocation) heroLocation.textContent = p.location;
  if (heroBio) heroBio.textContent = p.bioSummary;
  if (heroAvatar) {
    heroAvatar.src = p.avatar;
    heroAvatar.alt = p.name;
  }

  if (p.socialLinks) {
    const socialMarkup = p.socialLinks.map(link => `
      <a href="${link.url}" ${link.url.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"'}
         class="group inline-flex items-center justify-center gap-2 min-w-[2.5rem] h-10 px-3.5 rounded-full bg-white/90 dark:bg-white/[0.06] hover:bg-zinc-900 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-white/10 transition-all hover:-translate-y-0.5 text-xs font-medium backdrop-blur-md shadow-xs"
         title="${link.name}" aria-label="${link.name}">
        ${renderSocialIcon(link.icon)}
        <span class="hidden sm:inline">${link.name}</span>
      </a>
    `).join('');

    if (heroSocials) heroSocials.innerHTML = socialMarkup;
    if (contactSocials) contactSocials.innerHTML = socialMarkup;

    const scholarEntry = p.socialLinks.find(l => l.name.toLowerCase().includes('scholar'));
    if (scholarLink && scholarEntry && scholarEntry.url) {
      scholarLink.href = scholarEntry.url;
    }
  }

  const aboutTextContainer = document.getElementById('about-text-container');
  if (aboutTextContainer && p.aboutLong) {
    aboutTextContainer.innerHTML = p.aboutLong.map((paragraph, idx) => `
      <p class="${idx === 0 ? 'text-zinc-900 dark:text-zinc-100 font-medium text-base leading-relaxed' : 'text-zinc-600 dark:text-zinc-300/90 leading-relaxed'}">${paragraph}</p>
    `).join('');
  }

  const interestsContainer = document.getElementById('research-interests-container');
  if (interestsContainer && p.researchInterests) {
    const dotColors = ['bg-sky-600/80', 'bg-emerald-600/80', 'bg-amber-600/80', 'bg-violet-600/80', 'bg-rose-500/80', 'bg-teal-600/80'];
    interestsContainer.innerHTML = p.researchInterests.map((interest, idx) => `
      <span class="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-medium bg-white/85 dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-100 border border-zinc-200/80 dark:border-white/10 transition-transform hover:-translate-y-0.5">
        <span class="w-1.5 h-1.5 rounded-full ${dotColors[idx % dotColors.length]}"></span>
        ${interest}
      </span>
    `).join('');
  }

  // Keep Hero View CV button strictly view-only (no direct PDF href)
  const resumeBtn = document.getElementById('download-resume-btn');
  if (resumeBtn && p.resumePdf) {
    resumeBtn.setAttribute('data-cv-url', p.resumePdf);
  }
}

/* =========================================================================
   3B. Render Vibrant Multi-Color Achievements & Honors Grid
   ========================================================================= */
function renderAchievementsShowcase() {
  const grid = document.getElementById('achievements-showcase-grid');
  const awards = PORTFOLIO_DATA.resume && PORTFOLIO_DATA.resume.awards;
  if (!grid || !awards) return;

  grid.innerHTML = awards.map((award, idx) => {
    const theme = getColorTheme(award.color, idx);
    const iconName = award.icon || 'award';
    const bg = getContextualBackdrop(`${award.title} ${award.issuer} ${award.detail}`);
    const giant = getAwardGiantEmblem(award);

    return `
      <div class="color-card ${theme.card} rounded-3xl p-6 flex flex-col justify-between gap-4">
        ${renderBgLayers(bg, giant, theme.wave)}
        <svg class="luxe-wave w-full h-full opacity-55 dark:opacity-80" viewBox="0 0 320 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,204 C85,186 168,214 252,184 C284,173 306,180 320,188 L320,220 L0,220 Z" fill="${theme.wave}" fill-opacity="0.16" />
          <path d="M0,213 C110,198 195,182 278,200 C298,204 312,200 320,195 L320,220 L0,220 Z" fill="${theme.wave}" fill-opacity="0.12" />
        </svg>
        <div class="relative z-10">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div class="w-11 h-11 rounded-2xl border ${theme.iconBox} flex items-center justify-center shrink-0">
              <i data-lucide="${iconName}" class="w-5 h-5"></i>
            </div>
            <div class="flex flex-col items-end gap-1.5">
              ${award.metric ? `
                <span class="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full border ${theme.pill}">
                  ${award.metric}
                </span>
              ` : ''}
              <span class="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-medium">${award.year}</span>
            </div>
          </div>

          <h3 class="font-display text-base sm:text-lg font-bold text-slate-950 dark:text-white leading-snug mb-1.5">
            ${award.title}
          </h3>
          <p class="text-xs font-semibold ${theme.issuer}">
            ${award.issuer}
          </p>
          <div class="luxe-underline mb-3" style="background: ${theme.bar};"></div>
          <p class="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300/90 leading-relaxed">
            ${award.detail}
          </p>
        </div>
      </div>
    `;
  }).join('');
}

/* =========================================================================
   4. Render Recent News & Highlights
   ========================================================================= */
function renderNews() {
  const container = document.getElementById('news-container');
  if (!container || !PORTFOLIO_DATA.news) return;

  const newsPalette = ['indigo', 'amber', 'emerald', 'cyan', 'rose'];

  container.innerHTML = PORTFOLIO_DATA.news.map((item, idx) => {
    const theme = getColorTheme(newsPalette[idx % newsPalette.length], idx);
    const bg = getContextualBackdrop(item.text);
    return `
      <div class="glass-tile overflow-hidden flex flex-col sm:flex-row items-start gap-2 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl">
        ${renderBgLayers(bg)}
        <span class="shrink-0 font-mono px-2.5 py-0.5 sm:py-1 text-[11px] font-semibold rounded-full border ${theme.pill}">
          ${item.date}
        </span>
        <p class="w-full text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">${item.text}</p>
      </div>
    `;
  }).join('');
}

/* =========================================================================
   5. Render Scholar Publications & Filtering
   ========================================================================= */
let currentPublicationType = "All";
let currentSearchQuery = "";

function getBadgeStyle(type) {
  const t = (type || '').toLowerCase();
  if (t === 'journal') {
    return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
  }
  if (t === 'conference') {
    return 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25';
  }
  if (t === 'preprint') {
    return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25';
  }
  return 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25';
}

function renderPublications() {
  const listContainer = document.getElementById('publications-list');
  const countBadge = document.getElementById('publications-count');
  if (!listContainer || !PORTFOLIO_DATA.publications) return;

  const filtered = PORTFOLIO_DATA.publications.filter(pub => {
    const matchesType = currentPublicationType === "All" || pub.type.toLowerCase() === currentPublicationType.toLowerCase();

    const query = currentSearchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      pub.title.toLowerCase().includes(query) ||
      pub.venue.toLowerCase().includes(query) ||
      pub.year.toString().includes(query) ||
      pub.authors.some(a => a.toLowerCase().includes(query));

    return matchesType && matchesSearch;
  });

  if (countBadge) {
    countBadge.textContent = `${filtered.length} paper${filtered.length === 1 ? '' : 's'}`;
  }

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="bento-card rounded-3xl text-center py-14 px-6">
        <i data-lucide="file-search" class="w-10 h-10 mx-auto text-slate-400 mb-3"></i>
        <h4 class="font-display text-base font-bold text-slate-800 dark:text-slate-200">No matching papers</h4>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Try a different keyword or switch back to All.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  listContainer.innerHTML = filtered.map(pub => {
    const myName = (PORTFOLIO_DATA.personal.name || '').toLowerCase();
    const formattedAuthors = pub.authors.map(author => {
      const lower = author.toLowerCase();
      if ((myName && (lower.includes(myName) || myName.includes(lower))) || (lower.includes('gaurav') && lower.includes('yadav'))) {
        return `<strong class="dyn-accent-text font-semibold">${author}</strong>`;
      }
      return author;
    }).join(', ');

    const badgeStyle = getBadgeStyle(pub.type);
    const pubBg = getContextualBackdrop(`${pub.title} ${pub.venue} ${pub.abstract}`);

    return `
      <article class="bento-card rounded-3xl p-6 sm:p-7 group">
        ${renderBgLayers(pubBg)}
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${badgeStyle}">
              ${pub.type}
            </span>
            <span class="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
              ${pub.year}
            </span>
            ${pub.pages ? `
              <span class="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/10">
                ${pub.pages}
              </span>
            ` : ''}
          </div>
          ${pub.doi ? `
            <a href="${pub.doi}" target="_blank" rel="noopener noreferrer"
               class="font-mono text-[11px] text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors inline-flex items-center gap-1">
              <span>DOI</span> <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>
          ` : ''}
        </div>

        <h3 class="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white leading-snug mb-2.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
          ${pub.title}
        </h3>

        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-2">
          ${formattedAuthors}
        </p>

        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-5">
          <i data-lucide="book-open" class="w-3.5 h-3.5 text-indigo-500/80 shrink-0"></i>
          <span class="italic">${pub.venue}</span>
        </p>

        <div class="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-200/70 dark:border-white/[0.08]">
          <button onclick="toggleAbstract('${pub.id}')"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/12 transition-colors cursor-pointer">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
            <span>Abstract</span>
            <i id="abstract-icon-${pub.id}" data-lucide="chevron-down" class="w-3.5 h-3.5 transition-transform duration-200"></i>
          </button>

          ${pub.pdfUrl ? `
            <button type="button" onclick="openPdfViewer('${pub.pdfUrl}', '${pub.title.replace(/'/g, "\\'")}', '${(pub.venue || 'Research Manuscript').replace(/'/g, "\\'")}', false)"
               class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-700 dark:text-blue-200 bg-blue-500/12 hover:bg-blue-500/22 border border-blue-500/25 transition-colors cursor-pointer">
              <i data-lucide="file-down" class="w-3.5 h-3.5"></i>
              <span>${pub.pages ? 'Read PDF Manuscript' : 'PDF'}</span>
            </button>
          ` : ''}

          ${pub.codeUrl ? `
            <a href="${pub.codeUrl}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/12 transition-colors">
              <i data-lucide="code-2" class="w-3.5 h-3.5"></i>
              <span>Code</span>
            </a>
          ` : ''}

          <button onclick="copyBibtex('${pub.id}')"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors sm:ml-auto cursor-pointer">
            <i data-lucide="quote" class="w-3.5 h-3.5"></i>
            <span>Copy BibTeX</span>
          </button>
        </div>

        <div id="abstract-${pub.id}" class="abstract-drawer mt-3">
          <div class="glass-tile p-4 sm:p-5 rounded-2xl text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            <h5 class="font-mono text-[11px] uppercase tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 mb-2">Abstract</h5>
            <p>${pub.abstract}</p>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

function initPublicationFilters() {
  const filterBtns = document.querySelectorAll('.pub-filter-btn');
  const searchInput = document.getElementById('pub-search-input');

  const activeClasses = ['pill-gradient-active'];
  const inactiveClasses = ['text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-900/5', 'dark:hover:bg-white/10'];

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove(...activeClasses);
        b.classList.add(...inactiveClasses);
      });
      btn.classList.remove(...inactiveClasses);
      btn.classList.add(...activeClasses);

      currentPublicationType = btn.getAttribute('data-type') || "All";
      renderPublications();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      renderPublications();
    });
  }
}

window.toggleAbstract = function(id) {
  const drawer = document.getElementById(`abstract-${id}`);
  const icon = document.getElementById(`abstract-icon-${id}`);
  if (!drawer) return;

  const isOpen = drawer.classList.contains('open');
  if (isOpen) {
    drawer.classList.remove('open');
    if (icon) icon.style.transform = 'rotate(0deg)';
  } else {
    drawer.classList.add('open');
    if (icon) icon.style.transform = 'rotate(180deg)';
  }
};

function showPromptFallback(text) {
  window.prompt("Copy BibTeX citation:", text);
}

window.copyBibtex = function(id) {
  const pub = PORTFOLIO_DATA.publications.find(p => p.id === id);
  if (!pub || !pub.bibtex) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(pub.bibtex).then(() => {
      showToast("BibTeX citation copied to clipboard!", "success");
    }).catch(() => {
      showPromptFallback(pub.bibtex);
    });
  } else {
    showPromptFallback(pub.bibtex);
  }
};

/* =========================================================================
   6. Render Resume / CV Sections (With Multi-Color Skill & Award Cards)
   ========================================================================= */
function renderResume() {
  const r = PORTFOLIO_DATA.resume;
  if (!r) return;

  // Experience Timeline (Calm Satin Cards with Soft Mineral Dots)
  const expContainer = document.getElementById('resume-experience-list');
  const expPalette = ['indigo', 'cyan', 'emerald', 'violet'];
  if (expContainer && r.experience) {
    expContainer.innerHTML = r.experience.map((item, idx) => {
      const theme = getColorTheme(expPalette[idx % expPalette.length], idx);
      const expBg = getContextualBackdrop(`${item.role} ${item.company}`);
      return `
        <div class="relative pl-5 sm:pl-8">
          <div class="absolute left-0 top-5 w-3 h-3 sm:w-4 sm:h-4 rounded-full ${theme.dot} ring-4 ring-white/80 dark:ring-zinc-900"></div>
          <div class="bento-card rounded-3xl p-4 sm:p-6">
            ${renderBgLayers(expBg)}
            <div class="flex flex-wrap items-start justify-between gap-2 mb-1.5">
              <h4 class="font-display text-base font-bold text-zinc-950 dark:text-white leading-snug">${item.role}</h4>
              <span class="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${theme.pill} shrink-0">
                ${item.period}
              </span>
            </div>
            <p class="text-xs sm:text-sm font-medium ${theme.issuer} mb-3">${item.company} · <span class="text-zinc-500 dark:text-zinc-400 font-normal">${item.location}</span></p>
            <ul class="space-y-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300/90 leading-relaxed">
              ${item.highlights.map(hl => `
                <li class="flex items-start gap-2">
                  <span class="w-1.5 h-1.5 rounded-full ${theme.dot} mt-2 shrink-0 opacity-75"></span>
                  <span>${hl}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      `;
    }).join('');
  }

  // Education Timeline (Calm Satin Cards with Soft Mineral Dots)
  const eduContainer = document.getElementById('resume-education-list');
  const eduPalette = ['violet', 'amber', 'rose'];
  if (eduContainer && r.education) {
    eduContainer.innerHTML = r.education.map((item, idx) => {
      const theme = getColorTheme(eduPalette[idx % eduPalette.length], idx);
      const eduBg = idx === 0
        ? { src: 'assets/img/campus-diaries/campus-09-innovation-hub-night.webp', photo: true }
        : getContextualBackdrop(`${item.degree} ${item.description}`);
      return `
        <div class="relative pl-5 sm:pl-8">
          <div class="absolute left-0 top-5 w-3 h-3 sm:w-4 sm:h-4 rounded-full ${theme.dot} ring-4 ring-white/80 dark:ring-zinc-900"></div>
          <div class="bento-card rounded-3xl p-4 sm:p-6">
            ${renderBgLayers(eduBg)}
            <div class="flex flex-wrap items-start justify-between gap-2 mb-1.5">
              <h4 class="font-display text-base font-bold text-zinc-950 dark:text-white leading-snug">${item.degree}</h4>
              <span class="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${theme.pill} shrink-0">
                ${item.period}
              </span>
            </div>
            <p class="text-xs sm:text-sm font-medium ${theme.issuer} mb-2">${item.institution} · <span class="text-zinc-500 dark:text-zinc-400 font-normal">${item.location}</span></p>
            <p class="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300/90 leading-relaxed">${item.description}</p>
          </div>
        </div>
      `;
    }).join('');
  }

  // Multi-Color Technical Skills Cards
  const skillsContainer = document.getElementById('resume-skills-container');
  if (skillsContainer && r.skills) {
    skillsContainer.innerHTML = r.skills.map((group, idx) => {
      const theme = getColorTheme(group.color, idx);
      const skillBg = getContextualBackdrop(group.category);
      return `
        <div class="color-card ${theme.card} rounded-3xl p-5">
          ${renderBgLayers(skillBg)}
          <h5 class="font-mono text-[11px] font-bold ${theme.issuer} uppercase tracking-widest mb-3.5 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full ${theme.dot}"></span>
            ${group.category}
          </h5>
          <div class="flex flex-wrap gap-1.5">
            ${group.items.map(skill => `
              <span class="px-3 py-1 text-xs font-medium rounded-full bg-white/75 dark:bg-white/[0.07] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-100">
                ${skill}
              </span>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // Color-Coded Compact Awards Summary in CV
  const awardsContainer = document.getElementById('resume-awards-container');
  if (awardsContainer && r.awards) {
    awardsContainer.innerHTML = r.awards.map((award, idx) => {
      const theme = getColorTheme(award.color, idx);
      const iconName = award.icon || 'award';
      const awardBg = getContextualBackdrop(`${award.title} ${award.issuer}`);
      const giant = getAwardGiantEmblem(award);
      const compactGiant = { text: giant.text, size: 'text-[4.6rem]' };
      return `
        <div class="color-card ${theme.card} rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
          ${renderBgLayers(awardBg, compactGiant, theme.wave)}
          <div class="flex items-center justify-between w-full sm:w-auto gap-2 shrink-0 sm:mt-0.5">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border ${theme.iconBox} flex items-center justify-center shrink-0">
              <i data-lucide="${iconName}" class="w-4 h-4"></i>
            </div>
            <span class="sm:hidden font-mono text-[10px] px-2 py-0.5 rounded-full border ${theme.pill} font-semibold">${award.year}</span>
          </div>
          <div class="min-w-0 w-full flex-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h5 class="font-display text-sm font-bold text-slate-950 dark:text-white leading-snug">${award.title}</h5>
              <span class="hidden sm:inline font-mono text-[10px] px-2 py-0.5 rounded-full border ${theme.pill} font-semibold">${award.year}</span>
            </div>
            <p class="text-xs font-semibold ${theme.issuer} mt-0.5">${award.issuer}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300/85 mt-1 leading-relaxed">${award.detail}</p>
          </div>
        </div>
      `;
    }).join('');
  }
}

/* =========================================================================
   7. Render Campus Diaries Photo Gallery & Cinematic Lightbox Viewer
   ========================================================================= */
let currentGalleryCategory = "All";
let activePhotoIndex = 0;
let visiblePhotos = [];

function renderGallery() {
  const g = PORTFOLIO_DATA.gallery;
  const grid = document.getElementById('gallery-grid');
  const catContainer = document.getElementById('gallery-categories');
  if (!grid || !g) return;

  if (catContainer && g.categories) {
    catContainer.innerHTML = g.categories.map(cat => {
      const count = cat === "All"
        ? g.photos.length
        : g.photos.filter(p => p.category === cat).length;

      return `
        <button class="gallery-filter-btn shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 active:scale-[0.97] ${
          cat === currentGalleryCategory
            ? 'pill-gradient-active'
            : 'bg-white/75 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10'
        }" data-cat="${cat}">
          <span>${cat}</span>
          <span class="font-mono text-[10px] opacity-70">${count}</span>
        </button>
      `;
    }).join('');
  }

  visiblePhotos = g.photos.filter(p => currentGalleryCategory === "All" || p.category === currentGalleryCategory);

  grid.innerHTML = visiblePhotos.map((photo, index) => `
    <div class="glass-frame group relative rounded-2xl sm:rounded-3xl cursor-pointer transition-all duration-500 hover:-translate-y-1.5 active:scale-[0.98]"
         onclick="openLightbox(${index})">
      <div class="relative rounded-[0.8rem] sm:rounded-[1.2rem] overflow-hidden bg-slate-950">
        <div class="aspect-square sm:aspect-[4/3] overflow-hidden bg-slate-950">
          <img src="${photo.src}" alt="${photo.title}" loading="lazy" decoding="async"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
        </div>

        <div class="hidden sm:flex absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <i data-lucide="maximize-2" class="w-3.5 h-3.5"></i>
        </div>

        <div class="absolute inset-x-2 bottom-2 sm:inset-x-2.5 sm:bottom-2.5 rounded-xl sm:rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-white transition-all duration-300 group-hover:bg-black/60">
          <span class="font-mono text-[8.5px] sm:text-[10px] font-semibold uppercase tracking-widest text-emerald-300">${photo.category} · ${photo.date}</span>
          <h4 class="font-display text-[11px] sm:text-sm font-bold leading-snug mt-0.5 line-clamp-2">${photo.title}</h4>
          ${photo.caption ? `<p class="hidden sm:block text-[11px] text-slate-200/90 line-clamp-2 mt-0.5 opacity-85 group-hover:opacity-100 transition-opacity">${photo.caption}</p>` : ''}
        </div>
      </div>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

function initGalleryFilters() {
  const catContainer = document.getElementById('gallery-categories');
  if (!catContainer) return;

  catContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.gallery-filter-btn');
    if (!btn) return;

    currentGalleryCategory = btn.getAttribute('data-cat') || "All";
    renderGallery();
  });
}

function initLightbox() {
  const overlay = document.getElementById('lightbox-modal');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!overlay) return;

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => navigateLightbox(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateLightbox(1));

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeLightbox();
  });

  // Mobile touch-swipe navigation (left/right swipe switches photos)
  let touchStartX = 0;
  let touchStartY = 0;
  overlay.addEventListener('touchstart', (e) => {
    if (!overlay.classList.contains('active') || !e.changedTouches.length) return;
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  overlay.addEventListener('touchend', (e) => {
    if (!overlay.classList.contains('active') || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      navigateLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

window.navigateLightboxPublic = function(direction) {
  navigateLightbox(direction);
};

window.openLightbox = function(index) {
  const overlay = document.getElementById('lightbox-modal');
  if (!overlay || !visiblePhotos[index]) return;

  activePhotoIndex = index;
  updateLightboxContent();
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
};

function closeLightbox() {
  const overlay = document.getElementById('lightbox-modal');
  if (!overlay) return;
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function navigateLightbox(direction) {
  if (visiblePhotos.length === 0) return;
  activePhotoIndex = (activePhotoIndex + direction + visiblePhotos.length) % visiblePhotos.length;
  updateLightboxContent();
}

function updateLightboxContent() {
  const photo = visiblePhotos[activePhotoIndex];
  if (!photo) return;

  const img = document.getElementById('lightbox-img');
  const title = document.getElementById('lightbox-title');
  const caption = document.getElementById('lightbox-caption');
  const meta = document.getElementById('lightbox-meta');
  const counter = document.getElementById('lightbox-counter');

  if (img) img.src = photo.src;
  if (title) title.textContent = photo.title;
  if (caption) caption.textContent = photo.caption || '';
  if (meta) meta.textContent = `${photo.category} · ${photo.date}`;
  if (counter) counter.textContent = `${activePhotoIndex + 1} / ${visiblePhotos.length}`;
}

/* =========================================================================
   8. Dual-Email Consultation Contact & Quick Copy Utility
   ========================================================================= */
function renderContact() {
  const c = PORTFOLIO_DATA.contact;
  const p = PORTFOLIO_DATA.personal;
  if (!c) return;

  const subheading = document.getElementById('contact-subheading');
  const officeEl = document.getElementById('contact-office');
  const officeHoursEl = document.getElementById('contact-office-hours');
  const emailEl = document.getElementById('contact-email');
  const collegeEmailEl = document.getElementById('contact-college-email');
  const addressEl = document.getElementById('contact-address');

  const regularEmail = (c && c.email) || (p && p.email) || 'gauravhareyramsinghyadav@gmail.com';
  const collegeEmail = (c && c.collegeEmail) || (p && p.collegeEmail) || 'cs22b027@smail.iitm.ac.in';

  if (subheading) subheading.textContent = c.subheading;
  if (officeEl) officeEl.textContent = c.office;
  if (officeHoursEl) officeHoursEl.textContent = c.officeHours;
  if (emailEl) {
    emailEl.textContent = regularEmail;
    emailEl.href = `mailto:${regularEmail}`;
  }
  if (collegeEmailEl) {
    collegeEmailEl.textContent = collegeEmail;
    collegeEmailEl.href = `mailto:${collegeEmail}`;
  }
  if (addressEl) addressEl.textContent = c.address;
}

window.copyEmailAddress = function(kind = 'regular') {
  const c = PORTFOLIO_DATA.contact || {};
  const p = PORTFOLIO_DATA.personal || {};
  const email = kind === 'college'
    ? (c.collegeEmail || p.collegeEmail || 'cs22b027@smail.iitm.ac.in')
    : (c.email || p.email || 'gauravhareyramsinghyadav@gmail.com');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(() => {
      showToast(`Copied ${email} to clipboard!`, "success");
    });
  } else {
    window.prompt("Copy email address:", email);
  }
};

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;
    const subject = document.getElementById('form-subject').value;
    const message = document.getElementById('form-message').value;

    // Sends to regular consultation email
    const targetEmail = (PORTFOLIO_DATA.contact && PORTFOLIO_DATA.contact.email)
      || (PORTFOLIO_DATA.personal && PORTFOLIO_DATA.personal.email)
      || 'gauravhareyramsinghyadav@gmail.com';

    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(`[Consultation / Inquiry] ${subject}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\nMessage:\n${message}`)}`;

    window.location.href = mailtoUrl;
    showToast("Launching your email client for consultation!", "info");
    form.reset();
  });
}

/* =========================================================================
   9. Toast Notification System
   ========================================================================= */
function showToast(message, type = "success") {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  const isDark = document.documentElement.classList.contains('dark');

  const bgClasses = isDark
    ? 'bg-[#0f111a]/90 text-slate-100 border border-white/15'
    : 'bg-white/95 text-slate-900 border border-slate-200';
  const iconName = type === 'info' ? 'info' : 'check-circle-2';
  const iconColor = type === 'info' ? 'text-indigo-400' : 'text-emerald-400';

  toast.className = `toast ${bgClasses}`;
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-5 h-5 ${iconColor} shrink-0"></i>
    <span class="text-xs sm:text-sm font-medium">${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* =========================================================================
   10. Visitor Access Security Gate & Private CV Download/View Tracking
   ========================================================================= */
const VISITOR_STORAGE_KEY = 'portfolio_visitor_profile_v1';
const VISITOR_SESSION_KEY = 'portfolio_visitor_session_logged_v1';
let pendingCvTrigger = null;

function classifyContactInput(raw) {
  const val = (raw || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (emailRegex.test(val)) {
    return { valid: true, type: 'Email', normalized: val.toLowerCase() };
  }
  const digitsOnly = val.replace(/[\s\-().+]/g, '');
  if (/^\d{7,15}$/.test(digitsOnly) && /^[+\d][\d\s\-().]+$/.test(val)) {
    return { valid: true, type: 'Mobile', normalized: val };
  }
  return { valid: false, type: null, normalized: val };
}

function getDeviceSummary() {
  const ua = navigator.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  const os = /Windows/i.test(ua) ? 'Windows'
    : /Android/i.test(ua) ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
    : /Mac OS/i.test(ua) ? 'macOS'
    : /Linux/i.test(ua) ? 'Linux' : 'Device';
  return `${isMobile ? 'Mobile' : 'Desktop'} · ${os} · ${browser}`;
}

function getSavedVisitorProfile() {
  try {
    const raw = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.name && parsed.contact) return parsed;
  } catch (e) {}
  return null;
}

function sendVisitorLogEvent(eventName, targetLabel = '') {
  const profile = getSavedVisitorProfile();
  if (!profile) return;

  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const trackingCfg = (typeof PORTFOLIO_DATA !== 'undefined' && PORTFOLIO_DATA.visitorTracking) || {};
  const cloudEndpoint = (trackingCfg.endpointUrl || '').trim();

  const payload = {
    timestamp: new Date().toISOString(),
    event: eventName,
    name: profile.name,
    contact: profile.contact,
    contactType: profile.contactType || 'Contact',
    target: targetLabel || window.location.pathname,
    device: getDeviceSummary(),
    pageUrl: window.location.href,
    referrer: document.referrer || 'Direct'
  };

  const jsonBody = JSON.stringify(payload);

  // 1. Send to private cloud collector (Google Apps Script -> Owner's Private Google Sheet)
  if (cloudEndpoint && /^https?:\/\//i.test(cloudEndpoint)) {
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([jsonBody], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon(cloudEndpoint, blob);
      } else {
        fetch(cloudEndpoint, {
          method: 'POST',
          mode: 'no-cors',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: jsonBody
        }).catch(() => {});
      }
    } catch (e) {}
  }

  // 2. Also send to local Python Admin Server when running on owner's machine (localhost)
  if (isLocalHost) {
    try {
      fetch('/api/visitor-log', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: jsonBody
      }).catch(() => {});
    } catch (e) {}
  }
}

function showVisitorGate(customSubtitle = null) {
  const overlay = document.getElementById('visitor-gate-overlay');
  const subtitleEl = document.getElementById('visitor-gate-subtitle');
  if (!overlay) return;

  const cfg = (typeof PORTFOLIO_DATA !== 'undefined' && PORTFOLIO_DATA.visitorTracking) || {};
  const titleEl = document.getElementById('visitor-gate-title');
  if (titleEl && cfg.gateTitle) titleEl.textContent = cfg.gateTitle;
  if (subtitleEl) {
    subtitleEl.textContent = customSubtitle || cfg.gateSubtitle || 'Please enter your name and email or mobile number to view my profile, research papers, and CV.';
  }

  document.body.classList.add('visitor-locked');
  overlay.classList.remove('hidden-gate');
  if (window.lucide) window.lucide.createIcons();

  const nameInput = document.getElementById('gate-visitor-name');
  if (nameInput) setTimeout(() => nameInput.focus(), 120);
}

function hideVisitorGate() {
  const overlay = document.getElementById('visitor-gate-overlay');
  document.body.classList.remove('visitor-locked');
  if (overlay) overlay.classList.add('hidden-gate');
}

function getResumePdfPath() {
  return (typeof PORTFOLIO_DATA !== 'undefined' && PORTFOLIO_DATA.personal && PORTFOLIO_DATA.personal.resumePdf)
    || 'assets/docs/resume.pdf?v=20261209-v15';
}

function executeCvAction(el) {
  if (!el) return;
  const source = el.getAttribute('data-cv-source') || 'Resume Button';
  // CV is strictly View-Only inside the website (no downloading / no printing)
  sendVisitorLogEvent('CV View (In-Site)', `${source} (Protected Viewer)`);
  openPdfViewer(
    getResumePdfPath(),
    'GAURAV HAREYRAM SINGH YADAV — Curriculum Vitae',
    'Protected In-Site View Only · Downloads Disabled',
    true
  );
}

function initVisitorGateAndTracking(isLocalHost) {
  const cfg = (typeof PORTFOLIO_DATA !== 'undefined' && PORTFOLIO_DATA.visitorTracking) || { enabled: true };
  if (cfg.enabled === false) return;

  const form = document.getElementById('visitor-gate-form');
  const nameInput = document.getElementById('gate-visitor-name');
  const contactInput = document.getElementById('gate-visitor-contact');
  const contactBadge = document.getElementById('gate-contact-badge');
  const errorBox = document.getElementById('gate-error-box');
  const errorText = document.getElementById('gate-error-text');
  const ownerSkipWrap = document.getElementById('gate-owner-skip-wrap');
  const ownerSkipBtn = document.getElementById('gate-owner-skip-btn');

  // Reveal localhost-only owner preview bypass
  if (isLocalHost && ownerSkipWrap && ownerSkipBtn) {
    ownerSkipWrap.classList.remove('hidden');
    ownerSkipBtn.addEventListener('click', () => {
      hideVisitorGate();
      showToast('Owner preview mode (local only)', 'info');
    });
  }

  // Live Email / Mobile detection badge
  if (contactInput && contactBadge) {
    contactInput.addEventListener('input', () => {
      const check = classifyContactInput(contactInput.value);
      if (!contactInput.value.trim()) {
        contactBadge.classList.add('hidden');
        return;
      }
      contactBadge.classList.remove('hidden');
      if (check.valid) {
        contactBadge.textContent = `✓ ${check.type} detected`;
        contactBadge.className = 'font-mono text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/30';
      } else {
        contactBadge.textContent = 'Enter email or phone';
        contactBadge.className = 'font-mono text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/30';
      }
    });
  }

  // Check if visitor already verified in this browser
  const existingProfile = getSavedVisitorProfile();
  if (existingProfile) {
    hideVisitorGate();
    // Silently log a Return Visit once per browser session
    if (!sessionStorage.getItem(VISITOR_SESSION_KEY)) {
      sessionStorage.setItem(VISITOR_SESSION_KEY, '1');
      sendVisitorLogEvent('Return Visit', window.location.hash || 'Portfolio Home');
    }
  } else {
    showVisitorGate();
  }

  // Handle Visitor Gate Submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (errorBox) errorBox.classList.add('hidden');

      const nameVal = (nameInput ? nameInput.value : '').trim();
      const contactCheck = classifyContactInput(contactInput ? contactInput.value : '');

      if (nameVal.length < 2) {
        if (errorText) errorText.textContent = 'Please enter your full name (at least 2 characters).';
        if (errorBox) errorBox.classList.remove('hidden');
        if (nameInput) nameInput.focus();
        return;
      }

      if (!contactCheck.valid) {
        if (errorText) errorText.textContent = 'Please enter a valid email address or mobile number (7–15 digits).';
        if (errorBox) errorBox.classList.remove('hidden');
        if (contactInput) contactInput.focus();
        return;
      }

      const profile = {
        name: nameVal,
        contact: contactCheck.normalized,
        contactType: contactCheck.type,
        firstSeen: new Date().toISOString()
      };

      try {
        localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(profile));
        sessionStorage.setItem(VISITOR_SESSION_KEY, '1');
      } catch (err) {}

      sendVisitorLogEvent('Website Visit', window.location.hash || 'Portfolio Home');
      hideVisitorGate();
      showToast(`Welcome, ${nameVal}!`, 'success');

      if (pendingCvTrigger) {
        const triggerEl = pendingCvTrigger;
        pendingCvTrigger = null;
        setTimeout(() => executeCvAction(triggerEl), 220);
      }
    });
  }

  // Attach Protected View-Only CV listeners to every CV button across the site
  document.querySelectorAll('[data-cv-action]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const profile = getSavedVisitorProfile();

      if (!profile) {
        // Intercept if visitor somehow bypassed gate
        pendingCvTrigger = el;
        showVisitorGate('Please enter your name and email or mobile number to view Gaurav\'s CV inside the site.');
        return;
      }

      executeCvAction(el);
    });
  });
}

/* =========================================================================
   11. Visual Academic Milestone Journey Ribbon (2017 -> 2026)
   ========================================================================= */
function renderJourneyRibbon() {
  const container = document.getElementById('journey-ribbon-container');
  const items = PORTFOLIO_DATA.journey;
  if (!container || !Array.isArray(items)) return;

  container.innerHTML = items.map((m, idx) => {
    const theme = getColorTheme(m.color, idx);
    const jBg = getContextualBackdrop(`${m.title} ${m.badge} ${m.detail}`);
    const jGlyphText = m.title.includes('Rank #3') ? '3'
      : m.title.includes('6G') ? '6G'
      : m.title.includes('JEE') ? '87'
      : m.title.includes('KVPY') ? '162'
      : m.title.includes('PRMO') ? '16'
      : m.title.includes('SPI') ? '10'
      : m.title.includes('IISc') ? 'IISc'
      : 'JSO';
    const jGiant = { text: jGlyphText, size: jGlyphText.length > 2 ? 'text-[4.6rem]' : 'text-[6.2rem]' };
    return `
      <div class="color-card ${theme.card} w-full md:shrink-0 md:w-[270px] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2.5">
        ${renderBgLayers(jBg, jGiant, theme.wave)}
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${theme.pill}">${m.year}</span>
          <div class="w-8 h-8 rounded-xl border ${theme.iconBox} flex items-center justify-center shrink-0">
            <i data-lucide="${m.icon || 'award'}" class="w-4 h-4"></i>
          </div>
        </div>
        <div>
          <h4 class="font-display text-sm sm:text-base font-bold text-slate-950 dark:text-white leading-snug">${m.title}</h4>
          <p class="font-mono text-[11px] font-semibold ${theme.issuer} mt-0.5">${m.badge}</p>
          <p class="text-xs text-slate-600 dark:text-slate-300/85 mt-1.5 leading-relaxed">${m.detail}</p>
        </div>
      </div>
    `;
  }).join('');

  initJourneyRibbonControls(container);
}

window.scrollJourneyRibbon = function(direction) {
  const container = document.getElementById('journey-ribbon-container');
  if (!container) return;
  const step = Math.max(260, Math.round(container.clientWidth * 0.72));
  container.scrollBy({ left: direction * step, behavior: 'smooth' });
};

function initJourneyRibbonControls(container) {
  if (!container || container.dataset.scrollBound === '1') return;
  container.dataset.scrollBound = '1';

  // 1. Desktop click-and-drag horizontal scrolling
  let isDragging = false;
  let startX = 0;
  let startScrollLeft = 0;

  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.pageX - container.offsetLeft;
    startScrollLeft = container.scrollLeft;
    container.style.scrollBehavior = 'auto';
  });

  const stopDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    container.style.scrollBehavior = 'smooth';
  };

  window.addEventListener('mouseup', stopDrag);
  container.addEventListener('mouseleave', stopDrag);

  container.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - container.offsetLeft;
    const walk = (x - startX) * 1.4;
    container.scrollLeft = startScrollLeft - walk;
  });

  // 2. Smooth mouse-wheel horizontal scrolling when hovering over the ribbon
  container.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const atStart = container.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        container.scrollLeft += e.deltaY * 1.1;
      }
    }
  }, { passive: false });
}

/* =========================================================================
   12. Filterable IIT Madras & IISc Bangalore Key Coursework Matrix
   ========================================================================= */
let activeCourseTrack = 'All';

function renderCourseworkMatrix() {
  const tabsEl = document.getElementById('coursework-tabs');
  const gridEl = document.getElementById('coursework-grid');
  const groups = PORTFOLIO_DATA.coursework;
  if (!tabsEl || !gridEl || !Array.isArray(groups)) return;

  const tracks = ['All', ...groups.map(g => g.track)];
  tabsEl.innerHTML = tracks.map(tr => `
    <button type="button" onclick="setCourseworkTrack('${tr.replace(/'/g, "\\'")}')"
            class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              tr === activeCourseTrack
                ? 'pill-gradient-active'
                : 'glass-tile text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }">
      ${tr}
    </button>
  `).join('');

  const visible = activeCourseTrack === 'All'
    ? groups
    : groups.filter(g => g.track === activeCourseTrack);

  gridEl.innerHTML = visible.map((g, idx) => {
    const theme = getColorTheme(g.color, idx);
    const cwBg = getContextualBackdrop(`${g.track} ${g.label}`);
    const cwGlyph = g.track.includes('CSE') ? '</>'
      : g.track.includes('AI') ? 'AI'
      : g.track.includes('IISc') ? 'IISc'
      : 'Σ';
    const cwGiant = { text: cwGlyph, size: cwGlyph.length > 2 ? 'text-[5.2rem]' : 'text-[7.2rem]' };
    return `
      <div class="color-card ${theme.card} rounded-3xl p-5 flex flex-col gap-3.5">
        ${renderBgLayers(cwBg, cwGiant, theme.wave)}
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl border ${theme.iconBox} flex items-center justify-center shrink-0">
              <i data-lucide="${g.icon || 'book-open'}" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0">
              <h4 class="font-display text-sm sm:text-base font-bold text-slate-950 dark:text-white leading-tight truncate">${g.label}</h4>
              <span class="font-mono text-[10px] uppercase tracking-wider ${theme.issuer} font-semibold">${g.courses.length} Courses</span>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${g.courses.map(c => `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11.5px] font-medium ${
              c.highlight
                ? `border ${theme.pill} font-semibold shadow-xs`
                : 'bg-white/70 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-100'
            }">
              <span>${c.name}</span>
              ${c.code ? `<span class="font-mono text-[9.5px] opacity-75">· ${c.code}</span>` : ''}
            </span>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

window.setCourseworkTrack = function(track) {
  activeCourseTrack = track;
  renderCourseworkMatrix();
};

/* =========================================================================
   13. Subtle Desktop 3D Glass Tilt & Specular Glare on Showcase Cards
   ========================================================================= */
function init3DGlassTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const targets = document.querySelectorAll('.luxe-card, #achievements-showcase-grid .color-card');
  targets.forEach(card => {
    card.classList.add('tilt-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 9;
      const rotX = (0.5 - py) * 9;
      card.classList.add('is-tilting');
      card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });
}

/* =========================================================================
   14. Quick Command Palette (Ctrl + K / Cmd + K)
   ========================================================================= */
let cmdItems = [];
let cmdActiveIndex = 0;

function buildCommandItems() {
  const list = [
    { group: 'Quick Actions', icon: 'eye', title: 'View Resume (In-Site Protected)', sub: 'View official IIT Madras CV inside protected viewer (no download)', run: () => { const el = document.getElementById('download-resume-btn'); if (el) el.click(); } },
    { group: 'Quick Actions', icon: 'mail', title: 'Copy Consultation Email', sub: 'gauravhareyramsinghyadav@gmail.com', run: () => copyEmailAddress('regular') },
    { group: 'Quick Actions', icon: 'graduation-cap', title: 'Copy IIT Madras Email', sub: 'cs22b027@smail.iitm.ac.in', run: () => copyEmailAddress('college') },
    { group: 'Quick Actions', icon: 'bar-chart-2', title: 'Open Kaggle Profile', sub: 'kaggle.com/gauravsinghyad', run: () => window.open('https://www.kaggle.com/gauravsinghyad', '_blank', 'noopener,noreferrer') },
    { group: 'Quick Actions', icon: 'sparkles', title: 'Open Hugging Face Profile', sub: 'huggingface.co/Gaurav-s-y', run: () => window.open('https://huggingface.co/Gaurav-s-y', '_blank', 'noopener,noreferrer') },
    { group: 'Quick Actions', icon: 'sun-moon', title: 'Toggle Dark / Light Theme', sub: 'Switch frosted glass appearance', run: () => { const btn = document.getElementById('theme-toggle'); if (btn) btn.click(); } },
    { group: 'Jump to Section', icon: 'sparkles', title: 'Hero & Top Highlights', sub: 'CGPA 9.66 · AIR 87 Mains · AIR 412 Adv · 6G · STAR TA', run: () => jumpToSection('#hero') },
    { group: 'Jump to Section', icon: 'user', title: 'About Me & 2017–2026 Journey', sub: 'Biography, Research Pillars & Milestone Ribbon', run: () => jumpToSection('#about') },
    { group: 'Jump to Section', icon: 'trophy', title: 'Achievements & Honors', sub: '9 national & IIT Madras distinctions', run: () => jumpToSection('#achievements') },
    { group: 'Jump to Section', icon: 'book-open', title: 'Publications & Research Papers', sub: '5 papers & downloadable PDF manuscripts', run: () => jumpToSection('#publications') },
    { group: 'Jump to Section', icon: 'briefcase', title: 'Curriculum Vitae & Coursework', sub: 'Experience, Education, Tech Stack & IITM/IISc Courses', run: () => jumpToSection('#resume') },
    { group: 'Jump to Section', icon: 'camera', title: 'Campus Diaries Photo Gallery', sub: '21 real photos from IIT Madras', run: () => jumpToSection('#gallery') },
    { group: 'Jump to Section', icon: 'send', title: 'Consultation & Contact', sub: 'Dual emails & direct message studio', run: () => jumpToSection('#contact') }
  ];

  if (PORTFOLIO_DATA.publications) {
    PORTFOLIO_DATA.publications.forEach(pub => {
      list.push({
        group: 'Research Papers',
        icon: 'file-text',
        title: pub.title,
        sub: `${pub.year} · ${pub.type} · ${pub.venue}`,
        run: () => {
          if (pub.pdfUrl) {
            openPdfViewer(pub.pdfUrl, pub.title, pub.venue, false);
          } else {
            jumpToSection('#publications');
          }
        }
      });
    });
  }

  return list;
}

function jumpToSection(hash) {
  const el = document.querySelector(hash);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

window.openCommandPalette = function() {
  // Never allow Command Palette while visitor gate is locked
  if (document.body.classList.contains('visitor-locked')) return;
  const modal = document.getElementById('command-palette-modal');
  const input = document.getElementById('cmd-search-input');
  if (!modal) return;
  cmdItems = buildCommandItems();
  cmdActiveIndex = 0;
  if (input) input.value = '';
  renderCommandResults('');
  modal.classList.add('active');
  setTimeout(() => { if (input) input.focus(); }, 50);
};

window.closeCommandPalette = function() {
  const modal = document.getElementById('command-palette-modal');
  if (modal) modal.classList.remove('active');
};

let filteredCmdItems = [];

function renderCommandResults(query) {
  const listEl = document.getElementById('cmd-results-list');
  if (!listEl) return;

  const q = (query || '').toLowerCase().trim();
  filteredCmdItems = !q
    ? cmdItems
    : cmdItems.filter(it =>
        it.title.toLowerCase().includes(q)
        || it.sub.toLowerCase().includes(q)
        || it.group.toLowerCase().includes(q)
      );

  if (cmdActiveIndex >= filteredCmdItems.length) cmdActiveIndex = 0;

  if (filteredCmdItems.length === 0) {
    listEl.innerHTML = '<div class="py-10 text-center text-xs text-slate-400">No matching commands, sections, or papers.</div>';
    return;
  }

  listEl.innerHTML = filteredCmdItems.map((it, idx) => `
    <button type="button" onclick="executeCommandItem(${idx})"
            class="w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border border-transparent hover:bg-slate-900/5 dark:hover:bg-white/[0.06] transition-all cursor-pointer ${idx === cmdActiveIndex ? 'cmd-item-active' : ''}">
      <div class="w-8 h-8 rounded-xl bg-blue-500/12 border border-blue-400/25 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
        <i data-lucide="${it.icon}" class="w-4 h-4"></i>
      </div>
      <div class="min-w-0 flex-1">
        <div class="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white truncate">${it.title}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${it.sub}</div>
      </div>
      <span class="hidden sm:inline font-mono text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/5 dark:bg-white/[0.06] text-slate-400 shrink-0">${it.group}</span>
    </button>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

window.executeCommandItem = function(idx) {
  const item = filteredCmdItems[idx];
  closeCommandPalette();
  if (item && typeof item.run === 'function') item.run();
};

function initCommandPalette() {
  const modal = document.getElementById('command-palette-modal');
  const input = document.getElementById('cmd-search-input');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCommandPalette();
  });

  if (input) {
    input.addEventListener('input', (e) => {
      cmdActiveIndex = 0;
      renderCommandResults(e.target.value);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('active')) closeCommandPalette();
      else openCommandPalette();
      return;
    }

    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeCommandPalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredCmdItems.length) {
        cmdActiveIndex = (cmdActiveIndex + 1) % filteredCmdItems.length;
        renderCommandResults(input ? input.value : '');
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredCmdItems.length) {
        cmdActiveIndex = (cmdActiveIndex - 1 + filteredCmdItems.length) % filteredCmdItems.length;
        renderCommandResults(input ? input.value : '');
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeCommandItem(cmdActiveIndex);
    }
  });
}

/* =========================================================================
   15. In-Page Frosted-Glass PDF Reader Modal
       - Resume / CV: STRICTLY VIEW-ONLY Protected Canvas Renderer (PDF.js)
         No Download, No Print, No New Tab, No Right-Click, Visitor Watermark
       - Public Research Manuscripts: Standard In-Page Reader + Download
   ========================================================================= */
let activePdfIsResume = false;
let activeProtectedPdfUrl = '';
let protectedCvZoom = 1.0;
let pdfJsLoadPromise = null;

function ensurePdfJsLoaded() {
  if (typeof window.pdfjsLib !== 'undefined') {
    return Promise.resolve(window.pdfjsLib);
  }
  if (pdfJsLoadPromise) return pdfJsLoadPromise;
  pdfJsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    script.onload = () => {
      if (typeof window.pdfjsLib !== 'undefined') resolve(window.pdfjsLib);
      else reject(new Error('pdfjsLib missing after load'));
    };
    script.onerror = () => reject(new Error('Failed to load PDF.js'));
    document.head.appendChild(script);
  });
  return pdfJsLoadPromise;
}

async function renderProtectedCvPages(pdfUrl, zoomFactor = 1.0) {
  const pagesEl = document.getElementById('pdf-canvas-pages');
  const statusEl = document.getElementById('pdf-canvas-status');
  const zoomLabel = document.getElementById('pdf-zoom-label');
  if (!pagesEl || !statusEl) return;

  if (zoomLabel) zoomLabel.textContent = `${Math.round(zoomFactor * 100)}%`;
  statusEl.classList.remove('hidden');
  statusEl.textContent = 'Loading protected view-only CV...';
  pagesEl.innerHTML = '';

  try {
    await ensurePdfJsLoaded();
  } catch (loadErr) {
    statusEl.textContent = 'Unable to load the protected CV renderer. Please check your internet connection and refresh.';
    return;
  }

  try {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    const loadingTask = window.pdfjsLib.getDocument({
      url: pdfUrl,
      disableAutoFetch: false,
      disableStream: false
    });
    const pdf = await loadingTask.promise;
    const visitor = getSavedVisitorProfile();
    const watermarkText = visitor
      ? `VIEW ONLY · ${visitor.name} (${visitor.contact}) · gauravhareyram.github.io`
      : 'VIEW ONLY · PROTECTED CV · gauravhareyram.github.io';

    const containerWidth = Math.min(860, Math.max(300, (pagesEl.parentElement.clientWidth || 760) - 32));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const fitScale = (containerWidth / baseViewport.width) * zoomFactor;
      const viewport = page.getViewport({ scale: fitScale });

      const wrap = document.createElement('div');
      wrap.className = 'protected-cv-page-wrap bg-white';
      wrap.style.width = `${Math.floor(viewport.width)}px`;
      wrap.style.height = `${Math.floor(viewport.height)}px`;

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      await page.render({ canvasContext: ctx, viewport }).promise;

      // Stamp subtle diagonal view-only watermark directly onto canvas pixels
      ctx.save();
      ctx.globalAlpha = 0.085;
      ctx.fillStyle = '#0f172a';
      ctx.font = `600 ${Math.max(12, Math.round(viewport.width * 0.022))}px Inter, sans-serif`;
      ctx.translate(viewport.width / 2, viewport.height / 2);
      ctx.rotate(-Math.PI / 6);
      ctx.textAlign = 'center';
      for (let y = -viewport.height; y <= viewport.height; y += Math.max(130, viewport.height * 0.22)) {
        ctx.fillText(watermarkText, 0, y);
      }
      ctx.restore();

      // Transparent protective overlay blocks right-click save & drag
      const shield = document.createElement('div');
      shield.className = 'protected-cv-shield';
      shield.addEventListener('contextmenu', (e) => e.preventDefault());
      shield.addEventListener('dragstart', (e) => e.preventDefault());

      wrap.appendChild(canvas);
      wrap.appendChild(shield);
      pagesEl.appendChild(wrap);
    }

    statusEl.classList.add('hidden');
  } catch (err) {
    console.error('Protected CV render error:', err);
    statusEl.textContent = 'Could not render protected CV preview right now. Please refresh and try again.';
  }
}

window.adjustProtectedCvZoom = function(delta) {
  if (!activePdfIsResume || !activeProtectedPdfUrl) return;
  protectedCvZoom = Math.min(1.8, Math.max(0.6, +(protectedCvZoom + delta).toFixed(2)));
  renderProtectedCvPages(activeProtectedPdfUrl, protectedCvZoom);
};

window.openPdfViewer = function(pdfUrl, title, subtitle = 'PDF Manuscript', isResume = false) {
  if (document.body.classList.contains('visitor-locked')) return;
  const modal = document.getElementById('pdf-viewer-modal');
  const iframe = document.getElementById('pdf-modal-iframe');
  const canvasWrap = document.getElementById('pdf-canvas-container');
  const titleEl = document.getElementById('pdf-modal-title');
  const subEl = document.getElementById('pdf-modal-subtitle');
  const newTabEl = document.getElementById('pdf-modal-newtab');
  const dlEl = document.getElementById('pdf-modal-download');
  const badgeEl = document.getElementById('pdf-protected-badge');
  const zoomEl = document.getElementById('pdf-zoom-controls');
  if (!modal) return;

  activePdfIsResume = !!isResume;
  if (titleEl) titleEl.textContent = title || 'Document Preview';
  if (subEl) subEl.textContent = subtitle || 'PDF Document';

  if (activePdfIsResume) {
    // STRICT VIEW-ONLY MODE FOR CV: Hide Download, Hide New Tab, Hide Browser PDF Toolbar!
    activeProtectedPdfUrl = pdfUrl;
    protectedCvZoom = 1.0;
    document.body.classList.add('cv-protected-open');
    if (iframe) {
      iframe.src = 'about:blank';
      iframe.classList.add('hidden');
    }
    if (canvasWrap) canvasWrap.classList.remove('hidden');
    if (newTabEl) newTabEl.classList.add('hidden');
    if (dlEl) dlEl.classList.add('hidden');
    if (badgeEl) {
      badgeEl.classList.remove('hidden');
      badgeEl.classList.add('sm:inline-flex');
    }
    if (zoomEl) {
      zoomEl.classList.remove('hidden');
      zoomEl.classList.add('inline-flex');
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (window.lucide) window.lucide.createIcons();
    renderProtectedCvPages(pdfUrl, protectedCvZoom);
  } else {
    // Public Research Paper Manuscripts (Standard Reader)
    document.body.classList.remove('cv-protected-open');
    if (canvasWrap) canvasWrap.classList.add('hidden');
    if (iframe) {
      iframe.classList.remove('hidden');
      iframe.src = `${pdfUrl}${pdfUrl.includes('#') ? '' : '#view=FitH'}`;
    }
    if (newTabEl) {
      newTabEl.classList.remove('hidden');
      newTabEl.href = pdfUrl;
    }
    if (dlEl) {
      dlEl.classList.remove('hidden');
      dlEl.href = pdfUrl;
      dlEl.setAttribute('download', '');
    }
    if (badgeEl) badgeEl.classList.add('hidden');
    if (zoomEl) {
      zoomEl.classList.add('hidden');
      zoomEl.classList.remove('inline-flex');
    }
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (window.lucide) window.lucide.createIcons();
  }
};

window.closePdfViewer = function() {
  const modal = document.getElementById('pdf-viewer-modal');
  const iframe = document.getElementById('pdf-modal-iframe');
  const pagesEl = document.getElementById('pdf-canvas-pages');
  if (modal) modal.classList.remove('active');
  if (iframe) iframe.src = 'about:blank';
  if (pagesEl) pagesEl.innerHTML = '';
  activePdfIsResume = false;
  document.body.classList.remove('cv-protected-open');
  document.body.style.overflow = '';
};

function initPdfViewer() {
  const modal = document.getElementById('pdf-viewer-modal');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePdfViewer();
  });

  // Block right-click & Save/Print keyboard shortcuts while protected CV viewer is open
  modal.addEventListener('contextmenu', (e) => {
    if (activePdfIsResume) e.preventDefault();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closePdfViewer();
      return;
    }
    if (activePdfIsResume && (e.ctrlKey || e.metaKey)) {
      const k = e.key.toLowerCase();
      if (k === 's' || k === 'p' || k === 'u') {
        e.preventDefault();
        showToast('CV is View-Only inside the site (downloading & printing disabled).', 'info');
      }
    }
  });
}
