/**
 * =========================================================================
 * PORTFOLIO APPLICATION LOGIC
 * =========================================================================
 * Manages rendering of dynamic data, dark mode toggle, publication filtering &
 * search, BibTeX copy-to-clipboard, photo gallery lightbox, and contact form.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check for locally saved data updates from Admin Studio
  try {
    const customData = localStorage.getItem('custom_portfolio_data');
    if (customData) {
      const parsed = JSON.parse(customData);
      // If old dummy name exists, clear it so authentic IIT Madras resume data loads
      if (parsed.personal && parsed.personal.name && parsed.personal.name !== "Gaurav Singh Yadav") {
        localStorage.removeItem('custom_portfolio_data');
      } else {
        // Sync updated default profile photo if localStorage still points to older avatar
        const oldAvatars = ["assets/img/gaurav-image.jpg", "assets/img/gaurav image.jpg", "assets/img/avatar.svg"];
        if (parsed.personal && oldAvatars.includes(parsed.personal.avatar)) {
          parsed.personal.avatar = PORTFOLIO_DATA.personal.avatar;
          localStorage.setItem('custom_portfolio_data', JSON.stringify(parsed));
        }
        Object.assign(PORTFOLIO_DATA, parsed);
      }
    }
  } catch (e) {
    console.warn("Using default PORTFOLIO_DATA configuration", e);
  }

  // Initialize Theme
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
  initPublicationFilters();
  initGalleryFilters();
  initLightbox();
  initContactForm();

  // Show Owner Portal link only if running locally on owner's computer
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    const adminLink = document.getElementById('owner-portal-link');
    if (adminLink) adminLink.classList.remove('hidden');
  }

  // Setup Admin Shortcut: Ctrl + Shift + A (Active on owner's machine)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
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
   1. Theme Switcher (Dark / Light Mode)
   ========================================================================= */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleMobile = document.getElementById('theme-toggle-mobile');
  
  const savedTheme = localStorage.getItem('theme') || 
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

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
   2. Navigation & Mobile Drawer
   ========================================================================= */
function initNav() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    // Close mobile menu on clicking any link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // Active link highlighting on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const targetLink = document.querySelector(`.nav-link[href*="#${sectionId}"]`);
      
      if (targetLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          targetLink.classList.add('text-blue-600', 'dark:text-blue-400', 'font-semibold');
        } else {
          targetLink.classList.remove('text-blue-600', 'dark:text-blue-400', 'font-semibold');
        }
      }
    });
  });
}

/* =========================================================================
   3. Render Personal & Bio Information
   ========================================================================= */
function renderPersonal() {
  const p = PORTFOLIO_DATA.personal;
  if (!p) return;

  // Header Title & Logo
  const logoName = document.getElementById('logo-name');
  if (logoName) logoName.textContent = p.name;

  // Hero Section Elements
  const heroName = document.getElementById('hero-name');
  const heroTitle = document.getElementById('hero-title');
  const heroAffiliation = document.getElementById('hero-affiliation');
  const heroLocation = document.getElementById('hero-location');
  const heroBio = document.getElementById('hero-bio');
  const heroAvatar = document.getElementById('hero-avatar');
  const heroSocials = document.getElementById('hero-social-links');

  if (heroName) heroName.textContent = p.name;
  if (heroTitle) heroTitle.textContent = p.title;
  if (heroAffiliation) heroAffiliation.textContent = `${p.affiliation} • ${p.institution}`;
  if (heroLocation) heroLocation.textContent = p.location;
  if (heroBio) heroBio.textContent = p.bioSummary;
  if (heroAvatar) {
    heroAvatar.src = p.avatar;
    heroAvatar.alt = p.name;
  }

  // Render Social Links
  if (heroSocials && p.socialLinks) {
    heroSocials.innerHTML = p.socialLinks.map(link => `
      <a href="${link.url}" target="_blank" rel="noopener noreferrer" 
         class="p-2.5 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:hover:text-blue-400 transition-all shadow-sm hover:scale-110 flex items-center justify-center"
         title="${link.name}">
        <i data-lucide="${link.icon}" class="w-5 h-5"></i>
      </a>
    `).join('');
  }

  // About Long Narrative
  const aboutTextContainer = document.getElementById('about-text-container');
  if (aboutTextContainer && p.aboutLong) {
    aboutTextContainer.innerHTML = p.aboutLong.map(paragraph => `
      <p class="text-slate-600 dark:text-slate-300 leading-relaxed">${paragraph}</p>
    `).join('');
  }

  // Research Interests Tags
  const interestsContainer = document.getElementById('research-interests-container');
  if (interestsContainer && p.researchInterests) {
    interestsContainer.innerHTML = p.researchInterests.map(interest => `
      <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60">
        <i data-lucide="sparkles" class="w-3.5 h-3.5 text-blue-500"></i>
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
   4. Render Recent News Feed
   ========================================================================= */
function renderNews() {
  const container = document.getElementById('news-container');
  if (!container || !PORTFOLIO_DATA.news) return;

  container.innerHTML = PORTFOLIO_DATA.news.map(item => `
    <div class="flex items-start gap-4 p-4 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow transition-shadow">
      <span class="shrink-0 px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300">
        ${item.date}
      </span>
      <p class="text-sm text-slate-700 dark:text-slate-300 leading-snug">${item.text}</p>
    </div>
  `).join('');
}

/* =========================================================================
   5. Render Scholar Publications & Filtering
   ========================================================================= */
let currentPublicationType = "All";
let currentSearchQuery = "";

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
      <div class="text-center py-12 px-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        <i data-lucide="file-search" class="w-12 h-12 mx-auto text-slate-400 mb-3"></i>
        <h4 class="text-lg font-medium text-slate-700 dark:text-slate-200">No publications found</h4>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Try adjusting your search query or category filter.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  listContainer.innerHTML = filtered.map(pub => {
    // Highlight author's name in author list
    const myName = PORTFOLIO_DATA.personal.name.toLowerCase();
    const formattedAuthors = pub.authors.map(author => {
      if (author.toLowerCase().includes(myName) || myName.includes(author.toLowerCase())) {
        return `<strong class="text-blue-600 dark:text-blue-400 font-semibold underline decoration-blue-300 dark:decoration-blue-700 underline-offset-4">${author}</strong>`;
      }
      return author;
    }).join(', ');

    return `
      <article class="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
        <!-- Badges & Year -->
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              ${pub.type}
            </span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
              <i data-lucide="calendar" class="w-3.5 h-3.5 inline-block mr-1"></i>${pub.year}
            </span>
          </div>
          ${pub.doi ? `
            <a href="${pub.doi}" target="_blank" rel="noopener noreferrer" class="text-xs text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1">
              <span>DOI</span> <i data-lucide="external-link" class="w-3 h-3"></i>
            </a>
          ` : ''}
        </div>

        <!-- Title -->
        <h3 class="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-snug mb-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          ${pub.title}
        </h3>

        <!-- Authors -->
        <p class="text-sm text-slate-600 dark:text-slate-300 mb-2">
          ${formattedAuthors}
        </p>

        <!-- Venue / Journal -->
        <p class="text-xs md:text-sm italic font-medium text-slate-500 dark:text-slate-400 mb-4">
          <i data-lucide="book-open" class="w-3.5 h-3.5 inline-block mr-1"></i>${pub.venue}
        </p>

        <!-- Action Buttons -->
        <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-700/60">
          <!-- Abstract Toggle Button -->
          <button onclick="toggleAbstract('${pub.id}')" 
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
            <span>Abstract</span>
            <i id="abstract-icon-${pub.id}" data-lucide="chevron-down" class="w-3.5 h-3.5 transition-transform duration-200"></i>
          </button>

          <!-- PDF Download / View -->
          ${pub.pdfUrl ? `
            <a href="${pub.pdfUrl}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors">
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>PDF</span>
            </a>
          ` : ''}

          <!-- Code / GitHub link if present -->
          ${pub.codeUrl ? `
            <a href="${pub.codeUrl}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
              <i data-lucide="code" class="w-3.5 h-3.5"></i>
              <span>Code</span>
            </a>
          ` : ''}

          <!-- BibTeX Copy Button -->
          <button onclick="copyBibtex('${pub.id}')" 
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors ml-auto">
            <i data-lucide="quote" class="w-3.5 h-3.5"></i>
            <span>BibTeX</span>
          </button>
        </div>

        <!-- Abstract Accordion Drawer -->
        <div id="abstract-${pub.id}" class="abstract-drawer mt-3">
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h5 class="font-bold text-slate-800 dark:text-slate-100 mb-1 flex items-center gap-1.5">
              <i data-lucide="align-left" class="w-3.5 h-3.5 text-blue-500"></i> Abstract
            </h5>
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

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-blue-600', 'text-white', 'shadow');
        b.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
      });
      btn.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
      btn.classList.add('bg-blue-600', 'text-white', 'shadow');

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

// Global functions for inline HTML event handlers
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

window.copyBibtex = function(id) {
  const pub = PORTFOLIO_DATA.publications.find(p => p.id === id);
  if (!pub || !pub.bibtex) return;

  navigator.clipboard.writeText(pub.bibtex).then(() => {
    showToast("BibTeX citation copied to clipboard!", "success");
  }).catch(() => {
    // Fallback prompt if clipboard API is blocked
    showPromptFallback(pub.bibtex);
  });
};

/* =========================================================================
   6. Render Resume / CV Sections
   ========================================================================= */
function renderResume() {
  const r = PORTFOLIO_DATA.resume;
  if (!r) return;

  // Education Timeline
  const eduContainer = document.getElementById('resume-education-list');
  if (eduContainer && r.education) {
    eduContainer.innerHTML = r.education.map(item => `
      <div class="relative pl-6 pb-6 border-l-2 border-blue-500 last:border-transparent last:pb-0">
        <div class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500"></div>
        <div class="flex flex-wrap items-center justify-between gap-1 mb-1">
          <h4 class="text-base font-bold text-slate-900 dark:text-white">${item.degree}</h4>
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">${item.period}</span>
        </div>
        <p class="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">${item.institution} • ${item.location}</p>
        <p class="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">${item.description}</p>
      </div>
    `).join('');
  }

  // Experience Timeline
  const expContainer = document.getElementById('resume-experience-list');
  if (expContainer && r.experience) {
    expContainer.innerHTML = r.experience.map(item => `
      <div class="relative pl-6 pb-6 border-l-2 border-blue-500 last:border-transparent last:pb-0">
        <div class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500"></div>
        <div class="flex flex-wrap items-center justify-between gap-1 mb-1">
          <h4 class="text-base font-bold text-slate-900 dark:text-white">${item.role}</h4>
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">${item.period}</span>
        </div>
        <p class="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">${item.company} • ${item.location}</p>
        <ul class="list-disc list-outside ml-4 space-y-1 text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          ${item.highlights.map(hl => `<li>${hl}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }

  // Skills Grouping
  const skillsContainer = document.getElementById('resume-skills-container');
  if (skillsContainer && r.skills) {
    skillsContainer.innerHTML = r.skills.map(group => `
      <div class="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <h5 class="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
          <i data-lucide="check-circle" class="w-4 h-4 text-blue-500"></i> ${group.category}
        </h5>
        <div class="flex flex-wrap gap-2">
          ${group.items.map(skill => `
            <span class="px-2.5 py-1 text-xs font-medium rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 shadow-2xs">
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
      <div class="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <div class="p-2 rounded-lg bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 shrink-0">
          <i data-lucide="award" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h5 class="text-sm font-bold text-slate-900 dark:text-white">${award.title}</h5>
            <span class="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">${award.year}</span>
          </div>
          <p class="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">${award.issuer}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${award.detail}</p>
        </div>
      </div>
    `).join('');
  }
}

/* =========================================================================
   7. Render Photo Gallery & Lightbox Viewer
   ========================================================================= */
let currentGalleryCategory = "All";
let activePhotoIndex = 0;
let visiblePhotos = [];

function renderGallery() {
  const g = PORTFOLIO_DATA.gallery;
  const grid = document.getElementById('gallery-grid');
  const catContainer = document.getElementById('gallery-categories');
  if (!grid || !g) return;

  // Render Category Filter Buttons
  if (catContainer && g.categories) {
    catContainer.innerHTML = g.categories.map(cat => `
      <button class="gallery-filter-btn px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
        cat === currentGalleryCategory 
          ? 'bg-blue-600 text-white shadow' 
          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
      }" data-cat="${cat}">
        ${cat}
      </button>
    `).join('');
  }

  // Filter Photos
  visiblePhotos = g.photos.filter(p => currentGalleryCategory === "All" || p.category === currentGalleryCategory);

  grid.innerHTML = visiblePhotos.map((photo, index) => `
    <div class="group relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
         onclick="openLightbox(${index})">
      <div class="aspect-4/3 overflow-hidden bg-slate-900">
        <img src="${photo.src}" alt="${photo.title}" 
             class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
        <span class="text-xs font-semibold uppercase tracking-wider text-blue-300">${photo.category} • ${photo.date}</span>
        <h4 class="text-base font-bold leading-tight mt-1">${photo.title}</h4>
        <p class="text-xs text-slate-300 line-clamp-2 mt-1">${photo.caption}</p>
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

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => navigateLightbox(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateLightbox(1));

  // Click outside image to close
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
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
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
  if (caption) caption.textContent = photo.caption;
  if (meta) meta.textContent = `${photo.category} • ${photo.date}`;
  if (counter) counter.textContent = `${activePhotoIndex + 1} / ${visiblePhotos.length}`;
}

/* =========================================================================
   8. Contact Form & Details
   ========================================================================= */
function renderContact() {
  const c = PORTFOLIO_DATA.contact;
  const p = PORTFOLIO_DATA.personal;
  if (!c) return;

  const heading = document.getElementById('contact-heading');
  const subheading = document.getElementById('contact-subheading');
  const officeEl = document.getElementById('contact-office');
  const officeHoursEl = document.getElementById('contact-office-hours');
  const emailEl = document.getElementById('contact-email');
  const addressEl = document.getElementById('contact-address');

  if (heading) heading.textContent = c.heading;
  if (subheading) subheading.textContent = c.subheading;
  if (officeEl) officeEl.textContent = c.office;
  if (officeHoursEl) officeHoursEl.textContent = c.officeHours;
  if (emailEl) {
    emailEl.textContent = p.email;
    emailEl.href = `mailto:${p.email}`;
  }
  if (addressEl) addressEl.textContent = c.address;
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;
    const subject = document.getElementById('form-subject').value;
    const message = document.getElementById('form-message').value;

    // Trigger user's default email client pre-filled with the message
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
  
  let bgClasses = isDark ? 'bg-slate-800 text-slate-100 border border-slate-700' : 'bg-white text-slate-800 border border-slate-200';
  let iconName = 'check-circle-2';
  let iconColor = 'text-emerald-500';

  if (type === 'info') {
    iconName = 'info';
    iconColor = 'text-blue-500';
  }

  toast.className = `toast ${bgClasses}`;
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-5 h-5 ${iconColor} shrink-0"></i>
    <span class="text-sm font-medium">${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
