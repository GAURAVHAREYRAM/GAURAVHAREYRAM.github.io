/**
 * =========================================================================
 * PORTFOLIO APPLICATION LOGIC — MODERN EDITORIAL & BENTO UI
 * =========================================================================
 * Manages rendering of dynamic data, theme switching, spotlight hover cards,
 * scroll progress & reveals, publication search/filtering, BibTeX copier,
 * photo gallery lightbox, and contact utilities.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Only apply localStorage Admin Studio draft on localhost, and only if it matches the latest dataVersion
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
  renderNews();
  renderPublications();
  renderResume();
  renderGallery();
  renderContact();

  // Initialize Interactive Handlers
  initNav();
  initScrollProgress();
  initScrollReveal();
  initSpotlightCards();
  initPublicationFilters();
  initGalleryFilters();
  initLightbox();
  initContactForm();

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

  // Render Lucide icons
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
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // Active pill link highlighting on scroll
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
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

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

  // Render editorial serif styling on the surname
  if (heroName && p.name) {
    const parts = p.name.trim().split(/\s+/);
    if (parts.length > 1) {
      const last = parts.pop();
      heroName.innerHTML = `${parts.join(' ')} <span class="font-editorial italic font-normal gradient-text text-[1.12em]">${last}</span>`;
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

  // Render Social Links (Hero + Contact Card)
  if (p.socialLinks) {
    const socialMarkup = p.socialLinks.map(link => `
      <a href="${link.url}" target="_blank" rel="noopener noreferrer"
         class="group inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-200 border border-slate-200/90 dark:border-white/10 hover:border-indigo-400/40 transition-all hover:-translate-y-0.5 text-xs font-medium backdrop-blur-md"
         title="${link.name}">
        <i data-lucide="${link.icon}" class="w-3.5 h-3.5"></i>
        <span class="hidden sm:inline">${link.name}</span>
      </a>
    `).join('');

    if (heroSocials) heroSocials.innerHTML = socialMarkup;
    if (contactSocials) contactSocials.innerHTML = socialMarkup;

    // Wire Google Scholar CTA in Publications section to user's actual Scholar URL
    const scholarEntry = p.socialLinks.find(l => l.name.toLowerCase().includes('scholar'));
    if (scholarLink && scholarEntry && scholarEntry.url) {
      scholarLink.href = scholarEntry.url;
    }
  }

  // About Long Narrative
  const aboutTextContainer = document.getElementById('about-text-container');
  if (aboutTextContainer && p.aboutLong) {
    aboutTextContainer.innerHTML = p.aboutLong.map((paragraph, idx) => `
      <p class="${idx === 0 ? 'text-slate-800 dark:text-slate-100 font-medium text-base leading-relaxed' : 'text-slate-600 dark:text-slate-300/90 leading-relaxed'}">${paragraph}</p>
    `).join('');
  }

  // Research Interests Pills
  const interestsContainer = document.getElementById('research-interests-container');
  if (interestsContainer && p.researchInterests) {
    interestsContainer.innerHTML = p.researchInterests.map(interest => `
      <span class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-white/10 hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-colors">
        <span class="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"></span>
        ${interest}
      </span>
    `).join('');
  }

  // Resume Download Button Link
  const resumeDownloadBtn = document.getElementById('download-resume-btn');
  if (resumeDownloadBtn && p.resumePdf) {
    resumeDownloadBtn.href = p.resumePdf;
  }
}

/* =========================================================================
   4. Render Recent News & Highlights
   ========================================================================= */
function renderNews() {
  const container = document.getElementById('news-container');
  if (!container || !PORTFOLIO_DATA.news) return;

  container.innerHTML = PORTFOLIO_DATA.news.map(item => `
    <div class="group flex items-start gap-4 p-4 rounded-2xl bg-slate-900/[0.025] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07] hover:border-indigo-500/35 transition-all">
      <span class="shrink-0 font-mono px-2.5 py-1 text-[11px] font-semibold rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
        ${item.date}
      </span>
      <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${item.text}</p>
    </div>
  `).join('');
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
        <h4 class="text-base font-bold text-slate-800 dark:text-slate-200">No matching papers</h4>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Try a different keyword or switch back to All.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  listContainer.innerHTML = filtered.map(pub => {
    const myName = (PORTFOLIO_DATA.personal.name || '').toLowerCase();
    const formattedAuthors = pub.authors.map(author => {
      if (myName && (author.toLowerCase().includes(myName) || myName.includes(author.toLowerCase()))) {
        return `<strong class="text-indigo-600 dark:text-indigo-300 font-semibold">${author}</strong>`;
      }
      return author;
    }).join(', ');

    const badgeStyle = getBadgeStyle(pub.type);

    return `
      <article class="bento-card rounded-3xl p-6 sm:p-7 group">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2.5">
            <span class="font-mono px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${badgeStyle}">
              ${pub.type}
            </span>
            <span class="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
              ${pub.year}
            </span>
          </div>
          ${pub.doi ? `
            <a href="${pub.doi}" target="_blank" rel="noopener noreferrer"
               class="font-mono text-[11px] text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors inline-flex items-center gap-1">
              <span>DOI</span> <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>
          ` : ''}
        </div>

        <h3 class="text-lg sm:text-xl font-bold text-slate-950 dark:text-white leading-snug mb-2.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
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
            <a href="${pub.pdfUrl}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-colors">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>PDF</span>
            </a>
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
          <div class="p-4 sm:p-5 rounded-2xl bg-slate-900/[0.03] dark:bg-black/30 border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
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

  const activeClasses = ['bg-slate-950', 'text-white', 'dark:bg-white', 'dark:text-slate-950', 'shadow-sm'];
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
   6. Render Resume / CV Sections
   ========================================================================= */
function renderResume() {
  const r = PORTFOLIO_DATA.resume;
  if (!r) return;

  // Experience Timeline
  const expContainer = document.getElementById('resume-experience-list');
  if (expContainer && r.experience) {
    expContainer.innerHTML = r.experience.map(item => `
      <div class="relative pl-8">
        <div class="absolute left-0 top-5 w-4 h-4 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20 dark:ring-indigo-500/25"></div>
        <div class="bento-card rounded-3xl p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-2 mb-1.5">
            <h4 class="text-base font-bold text-slate-950 dark:text-white leading-snug">${item.role}</h4>
            <span class="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 shrink-0">
              ${item.period}
            </span>
          </div>
          <p class="text-xs sm:text-sm font-medium text-indigo-600 dark:text-indigo-300/90 mb-3">${item.company} · <span class="text-slate-500 dark:text-slate-400 font-normal">${item.location}</span></p>
          <ul class="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300/90 leading-relaxed">
            ${item.highlights.map(hl => `
              <li class="flex items-start gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0"></span>
                <span>${hl}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>
    `).join('');
  }

  // Education Timeline
  const eduContainer = document.getElementById('resume-education-list');
  if (eduContainer && r.education) {
    eduContainer.innerHTML = r.education.map(item => `
      <div class="relative pl-8">
        <div class="absolute left-0 top-5 w-4 h-4 rounded-full bg-violet-500 ring-4 ring-violet-500/20 dark:ring-violet-500/25"></div>
        <div class="bento-card rounded-3xl p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-2 mb-1.5">
            <h4 class="text-base font-bold text-slate-950 dark:text-white leading-snug">${item.degree}</h4>
            <span class="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20 shrink-0">
              ${item.period}
            </span>
          </div>
          <p class="text-xs sm:text-sm font-medium text-violet-600 dark:text-violet-300/90 mb-2">${item.institution} · <span class="text-slate-500 dark:text-slate-400 font-normal">${item.location}</span></p>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300/90 leading-relaxed">${item.description}</p>
        </div>
      </div>
    `).join('');
  }

  // Skills Matrix
  const skillsContainer = document.getElementById('resume-skills-container');
  if (skillsContainer && r.skills) {
    skillsContainer.innerHTML = r.skills.map(group => `
      <div class="bento-card rounded-3xl p-5">
        <h5 class="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 uppercase tracking-widest mb-3.5 flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
          ${group.category}
        </h5>
        <div class="flex flex-wrap gap-1.5">
          ${group.items.map(skill => `
            <span class="px-3 py-1 text-xs font-medium rounded-full bg-slate-900/[0.04] dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-400/50 hover:text-indigo-600 dark:hover:text-indigo-200 transition-colors">
              ${skill}
            </span>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  // Awards & Honors
  const awardsContainer = document.getElementById('resume-awards-container');
  if (awardsContainer && r.awards) {
    awardsContainer.innerHTML = r.awards.map(award => `
      <div class="bento-card rounded-2xl p-4 flex items-start gap-3.5">
        <div class="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
          <i data-lucide="award" class="w-4 h-4"></i>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h5 class="text-sm font-bold text-slate-950 dark:text-white leading-snug">${award.title}</h5>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold">${award.year}</span>
          </div>
          <p class="text-xs font-medium text-indigo-600 dark:text-indigo-300 mt-0.5">${award.issuer}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">${award.detail}</p>
        </div>
      </div>
    `).join('');
  }
}

/* =========================================================================
   7. Render Photo Gallery & Cinematic Lightbox Viewer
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
    catContainer.innerHTML = g.categories.map(cat => `
      <button class="gallery-filter-btn px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
        cat === currentGalleryCategory
          ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-sm'
          : 'bg-white/75 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 border border-slate-200/80 dark:border-white/10'
      }" data-cat="${cat}">
        ${cat}
      </button>
    `).join('');
  }

  visiblePhotos = g.photos.filter(p => currentGalleryCategory === "All" || p.category === currentGalleryCategory);

  grid.innerHTML = visiblePhotos.map((photo, index) => `
    <div class="group relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/80 dark:border-white/10 cursor-pointer shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5"
         onclick="openLightbox(${index})">
      <div class="aspect-[4/3] overflow-hidden bg-slate-950">
        <img src="${photo.src}" alt="${photo.title}" loading="lazy"
             class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
      </div>

      <!-- Top-right expand affordance -->
      <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <i data-lucide="maximize-2" class="w-3.5 h-3.5"></i>
      </div>

      <!-- Persistent subtle bottom vignette with richer hover reveal -->
      <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-5 pt-14 text-white transition-all duration-300">
        <span class="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-300">${photo.category} · ${photo.date}</span>
        <h4 class="text-sm sm:text-base font-bold leading-snug mt-0.5">${photo.title}</h4>
        ${photo.caption ? `<p class="text-xs text-slate-300 line-clamp-2 mt-1 opacity-80 group-hover:opacity-100 transition-opacity">${photo.caption}</p>` : ''}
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
}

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
   8. Contact Form & Quick Copy Utility
   ========================================================================= */
function renderContact() {
  const c = PORTFOLIO_DATA.contact;
  const p = PORTFOLIO_DATA.personal;
  if (!c) return;

  const subheading = document.getElementById('contact-subheading');
  const officeEl = document.getElementById('contact-office');
  const officeHoursEl = document.getElementById('contact-office-hours');
  const emailEl = document.getElementById('contact-email');
  const addressEl = document.getElementById('contact-address');

  if (subheading) subheading.textContent = c.subheading;
  if (officeEl) officeEl.textContent = c.office;
  if (officeHoursEl) officeHoursEl.textContent = c.officeHours;
  if (emailEl && p) {
    emailEl.textContent = p.email;
    emailEl.href = `mailto:${p.email}`;
  }
  if (addressEl) addressEl.textContent = c.address;
}

window.copyContactEmail = function() {
  const email = PORTFOLIO_DATA.personal && PORTFOLIO_DATA.personal.email;
  if (!email) return;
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

    const targetEmail = PORTFOLIO_DATA.personal.email;
    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(`[Website Contact] ${subject}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\nMessage:\n${message}`)}`;

    window.location.href = mailtoUrl;
    showToast("Launching your email client to send the message!", "info");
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
