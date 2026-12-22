/**
 * =========================================================================
 * PORTFOLIO ADMIN STUDIO JAVASCRIPT
 * =========================================================================
 * Handles authentication, live editing, file uploading, and synchronization
 * between the admin dashboard, local python server, and local storage.
 */

// Local copy of portfolio data
let adminData = null;
let serverAvailable = false;
let currentTab = 'profile';

// Pending upload placeholders
let pendingAvatarData = null;
let pendingCvData = null;
let pendingPaperPdf = null;
let pendingPhotoData = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Strictly lock Admin Portal to owner's local machine (never usable on public GitHub Pages)
  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (!isLocalHost) {
    const loginEl = document.getElementById('login-screen');
    const dashEl = document.getElementById('dashboard-screen');
    const blockEl = document.getElementById('public-block-screen');
    if (loginEl) loginEl.classList.add('hidden');
    if (dashEl) dashEl.classList.add('hidden');
    if (blockEl) blockEl.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  // Check if local Python API server is running
  await checkServerStatus();

  // Check existing session
  const token = sessionStorage.getItem('admin_token');
  if (token) {
    showDashboard();
  } else {
    showLogin();
  }

  // Setup login listener
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (window.lucide) window.lucide.createIcons();
});

/* =========================================================================
   1. Server Connectivity & Authentication
   ========================================================================= */
async function checkServerStatus() {
  try {
    const res = await fetch('/api/verify-session', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}`
      }
    });
    serverAvailable = true;
    updateServerBadge(true);
  } catch (err) {
    serverAvailable = false;
    updateServerBadge(false);
  }
}

function updateServerBadge(connected) {
  const badge = document.getElementById('server-status-badge');
  if (!badge) return;
  if (connected) {
    badge.className = "px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800";
    badge.textContent = "● Server Connected (Auto-saves to disk)";
  } else {
    badge.className = "px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-400 border border-amber-800";
    badge.textContent = "● Static Mode (Saves in browser & exports)";
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const passwordInput = document.getElementById('admin-password');
  const password = passwordInput.value.trim();
  const errorBox = document.getElementById('login-error');
  const errorText = document.getElementById('login-error-text');

  if (errorBox) errorBox.classList.add('hidden');

  if (serverAvailable) {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('admin_token', data.token);
        showDashboard();
        return;
      } else {
        showLoginError(data.message || "Invalid password");
        return;
      }
    } catch (err) {
      console.warn("Server login failed, falling back to local check", err);
    }
  }

  // Client-side fallback check (default password or stored in localStorage)
  const storedPassword = localStorage.getItem('admin_custom_password') || 'admin2026';
  if (password === storedPassword) {
    sessionStorage.setItem('admin_token', 'local_session_' + Date.now());
    showDashboard();
  } else {
    showLoginError("Incorrect password. Default is 'admin2026'");
  }
}

function showLoginError(msg) {
  const errorBox = document.getElementById('login-error');
  const errorText = document.getElementById('login-error-text');
  if (errorBox && errorText) {
    errorText.textContent = msg;
    errorBox.classList.remove('hidden');
  }
}

function logoutAdmin() {
  sessionStorage.removeItem('admin_token');
  showLogin();
}

function showLogin() {
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('dashboard-screen').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('dashboard-screen').classList.remove('hidden');
  loadAdminData();
}

/* =========================================================================
   2. Tab Switching
   ========================================================================= */
window.switchTab = function(tabName) {
  currentTab = tabName;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabName) {
      btn.className = "tab-btn active w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors bg-blue-600 text-white";
    } else {
      btn.className = "tab-btn w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors text-slate-400 hover:bg-slate-900 hover:text-white";
    }
  });

  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.add('hidden');
  });

  const activeContent = document.getElementById(`tab-${tabName}`);
  if (activeContent) {
    activeContent.classList.remove('hidden');
  }

  if (tabName === 'visitors') {
    loadVisitorLogs();
  }

  if (window.lucide) window.lucide.createIcons();
};

/* =========================================================================
   3. Load & Render Data into Forms
   ========================================================================= */
function loadAdminData() {
  // Check if user has saved changes in localStorage matching current dataVersion, otherwise use PORTFOLIO_DATA
  const saved = localStorage.getItem('custom_portfolio_data');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.dataVersion && parsed.dataVersion === PORTFOLIO_DATA.dataVersion) {
        adminData = parsed;
      } else {
        localStorage.removeItem('custom_portfolio_data');
        adminData = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
      }
    } catch (e) {
      adminData = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
    }
  } else {
    adminData = JSON.parse(JSON.stringify(PORTFOLIO_DATA));
  }

  populateProfileTab();
  populatePublicationsTab();
  populateGalleryTab();
  populateResumeTab();
  populateNewsTab();
  populateVisitorsTabSettings();
  loadVisitorLogs();

  if (window.lucide) window.lucide.createIcons();
}

function populateProfileTab() {
  const p = adminData.personal;
  if (!p) return;

  document.getElementById('edit-name').value = p.name || '';
  document.getElementById('edit-title').value = p.title || '';
  document.getElementById('edit-affiliation').value = p.affiliation || '';
  document.getElementById('edit-institution').value = p.institution || '';
  document.getElementById('edit-location').value = p.location || '';
  document.getElementById('edit-email').value = p.email || '';
  document.getElementById('edit-bio-summary').value = p.bioSummary || '';
  document.getElementById('edit-about-long').value = (p.aboutLong || []).join('\n\n');
  document.getElementById('edit-interests').value = (p.researchInterests || []).join('\n');
  
  const avatarImg = document.getElementById('edit-avatar-preview');
  if (avatarImg && p.avatar) {
    avatarImg.src = p.avatar;
  }

  // Render Social Links
  const socialsContainer = document.getElementById('social-links-editor');
  if (socialsContainer && p.socialLinks) {
    socialsContainer.innerHTML = p.socialLinks.map((link, idx) => `
      <div class="flex items-center gap-2">
        <span class="w-28 text-xs font-semibold text-slate-400 shrink-0">${link.name}:</span>
        <input type="url" value="${link.url}" onchange="updateSocialUrl(${idx}, this.value)"
               class="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:ring-1 focus:ring-blue-500 focus:outline-none" />
      </div>
    `).join('');
  }
}

window.updateSocialUrl = function(index, newUrl) {
  if (adminData && adminData.personal && adminData.personal.socialLinks[index]) {
    adminData.personal.socialLinks[index].url = newUrl;
  }
};

/* =========================================================================
   4. Publications Tab Management
   ========================================================================= */
function populatePublicationsTab() {
  const list = document.getElementById('admin-publications-list');
  const badge = document.getElementById('tab-badge-pubs');
  if (!list || !adminData.publications) return;

  badge.textContent = adminData.publications.length;

  list.innerHTML = adminData.publications.map((pub, idx) => `
    <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div class="space-y-1 flex-1">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800">${pub.type}</span>
          <span class="text-xs text-slate-500">${pub.year}</span>
        </div>
        <h4 class="text-sm font-bold text-white">${pub.title}</h4>
        <p class="text-xs text-slate-400">${pub.authors.join(', ')} • <em>${pub.venue}</em></p>
      </div>
      <div class="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <button onclick="editPublication(${idx})" class="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors" title="Edit Paper">
          <i data-lucide="edit-3" class="w-4 h-4"></i>
        </button>
        <button onclick="deletePublication(${idx})" class="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-400 transition-colors" title="Delete Paper">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

window.openPublicationModal = function(editIndex = -1) {
  const modal = document.getElementById('modal-publication');
  const title = document.getElementById('pub-modal-title');
  const form = document.getElementById('pub-form');
  form.reset();

  if (editIndex >= 0 && adminData.publications[editIndex]) {
    const pub = adminData.publications[editIndex];
    title.textContent = "Edit Publication";
    document.getElementById('pub-edit-id').value = editIndex;
    document.getElementById('pub-title').value = pub.title;
    document.getElementById('pub-authors').value = pub.authors.join(', ');
    document.getElementById('pub-venue').value = pub.venue;
    document.getElementById('pub-year').value = pub.year;
    document.getElementById('pub-type').value = pub.type;
    document.getElementById('pub-doi').value = pub.doi || '';
    document.getElementById('pub-pdf-url').value = pub.pdfUrl || '';
    document.getElementById('pub-abstract').value = pub.abstract || '';
    document.getElementById('pub-bibtex').value = pub.bibtex || '';
  } else {
    title.textContent = "Add New Publication";
    document.getElementById('pub-edit-id').value = "-1";
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
};

window.savePublication = function(e) {
  e.preventDefault();
  const editId = parseInt(document.getElementById('pub-edit-id').value, 10);
  
  const authors = document.getElementById('pub-authors').value
    .split(',')
    .map(a => a.trim())
    .filter(Boolean);

  const newPub = {
    id: editId >= 0 ? adminData.publications[editId].id : 'paper-' + Date.now(),
    title: document.getElementById('pub-title').value.trim(),
    authors: authors,
    venue: document.getElementById('pub-venue').value.trim(),
    year: parseInt(document.getElementById('pub-year').value, 10),
    type: document.getElementById('pub-type').value,
    doi: document.getElementById('pub-doi').value.trim(),
    pdfUrl: document.getElementById('pub-pdf-url').value.trim(),
    codeUrl: "",
    abstract: document.getElementById('pub-abstract').value.trim(),
    bibtex: document.getElementById('pub-bibtex').value.trim()
  };

  if (editId >= 0) {
    adminData.publications[editId] = newPub;
    showToast("Publication updated successfully!", "success");
  } else {
    adminData.publications.unshift(newPub);
    showToast("Publication added successfully!", "success");
  }

  closeModal('modal-publication');
  populatePublicationsTab();
};

window.deletePublication = function(index) {
  if (confirm("Are you sure you want to delete this publication?")) {
    adminData.publications.splice(index, 1);
    populatePublicationsTab();
    showToast("Publication removed.", "info");
  }
};

/* =========================================================================
   5. Photo Gallery Tab Management
   ========================================================================= */
function populateGalleryTab() {
  const grid = document.getElementById('admin-photos-grid');
  const badge = document.getElementById('tab-badge-photos');
  if (!grid || !adminData.gallery) return;

  badge.textContent = adminData.gallery.photos.length;

  grid.innerHTML = adminData.gallery.photos.map((photo, idx) => `
    <div class="relative group rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 p-2">
      <div class="aspect-4/3 overflow-hidden rounded-xl bg-slate-900 mb-2">
        <img src="${photo.src}" alt="${photo.title}" class="w-full h-full object-cover" />
      </div>
      <div class="px-1">
        <span class="text-[10px] font-bold text-blue-400 uppercase">${photo.category} • ${photo.date}</span>
        <h4 class="text-xs font-bold text-white truncate">${photo.title}</h4>
      </div>
      <button onclick="deletePhoto(${idx})" class="absolute top-4 right-4 p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg cursor-pointer" title="Delete Photo">
        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
      </button>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

window.openPhotoModal = function() {
  document.getElementById('photo-form').reset();
  document.getElementById('photo-preview').classList.add('hidden');
  document.getElementById('modal-photo').classList.remove('hidden');
  document.getElementById('modal-photo').classList.add('flex');
};

window.previewSelectedPhoto = function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const preview = document.getElementById('photo-preview');
    preview.src = evt.target.result;
    preview.classList.remove('hidden');
    document.getElementById('photo-filename-label').textContent = file.name;
    pendingPhotoData = {
      filename: file.name,
      dataUrl: evt.target.result
    };
  };
  reader.readAsDataURL(file);
};

window.savePhoto = async function(e) {
  e.preventDefault();
  if (!pendingPhotoData) {
    alert("Please select a photo file from your computer.");
    return;
  }

  let finalSrc = pendingPhotoData.dataUrl;

  // If server is available, upload file directly to assets/img/
  if (serverAvailable) {
    const uploadRes = await uploadFileToServer(pendingPhotoData.filename, pendingPhotoData.dataUrl, 'img');
    if (uploadRes.success) {
      finalSrc = uploadRes.filePath;
    }
  }

  const category = document.getElementById('photo-category').value.trim();
  const newPhoto = {
    id: 'photo-' + Date.now(),
    category: category,
    title: document.getElementById('photo-title').value.trim(),
    caption: document.getElementById('photo-caption').value.trim(),
    src: finalSrc,
    date: document.getElementById('photo-date').value.trim()
  };

  if (!adminData.gallery.categories.includes(category)) {
    adminData.gallery.categories.push(category);
  }

  adminData.gallery.photos.unshift(newPhoto);
  closeModal('modal-photo');
  populateGalleryTab();
  showToast("Photo added to gallery!", "success");
  pendingPhotoData = null;
};

window.deletePhoto = function(index) {
  if (confirm("Delete this photo from your gallery?")) {
    adminData.gallery.photos.splice(index, 1);
    populateGalleryTab();
    showToast("Photo deleted.", "info");
  }
};

/* =========================================================================
   6. Resume & CV Tab Management
   ========================================================================= */
function populateResumeTab() {
  const r = adminData.resume;
  if (!r) return;

  // Education list
  const eduList = document.getElementById('admin-education-list');
  if (eduList && r.education) {
    eduList.innerHTML = r.education.map((edu, idx) => `
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h5 class="text-xs font-bold text-white">${edu.degree} (${edu.period})</h5>
          <p class="text-[11px] text-slate-400">${edu.institution}</p>
        </div>
        <button onclick="deleteEducation(${idx})" class="text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      </div>
    `).join('');
  }

  // Experience list
  const expList = document.getElementById('admin-experience-list');
  if (expList && r.experience) {
    expList.innerHTML = r.experience.map((exp, idx) => `
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h5 class="text-xs font-bold text-white">${exp.role} (${exp.period})</h5>
          <p class="text-[11px] text-slate-400">${exp.company}</p>
        </div>
        <button onclick="deleteExperience(${idx})" class="text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      </div>
    `).join('');
  }

  // Skills editor
  const skillsContainer = document.getElementById('admin-skills-editor');
  if (skillsContainer && r.skills) {
    skillsContainer.innerHTML = r.skills.map((grp, idx) => `
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
        <label class="text-[11px] font-bold text-slate-300 uppercase">${grp.category}</label>
        <input type="text" value="${grp.items.join(', ')}" onchange="updateSkillGroup(${idx}, this.value)"
               class="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none" />
      </div>
    `).join('');
  }

  // Awards list
  const awardsList = document.getElementById('admin-awards-list');
  if (awardsList && r.awards) {
    awardsList.innerHTML = r.awards.map((award, idx) => `
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
        <div>
          <h5 class="text-xs font-bold text-white">${award.title} (${award.year})</h5>
          <p class="text-[11px] text-slate-400">${award.issuer}</p>
        </div>
        <button onclick="deleteAward(${idx})" class="text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
      </div>
    `).join('');
  }

  if (window.lucide) window.lucide.createIcons();
}

window.updateSkillGroup = function(idx, rawValue) {
  if (adminData && adminData.resume && adminData.resume.skills[idx]) {
    adminData.resume.skills[idx].items = rawValue.split(',').map(s => s.trim()).filter(Boolean);
  }
};

window.deleteEducation = function(idx) {
  adminData.resume.education.splice(idx, 1);
  populateResumeTab();
};

window.deleteExperience = function(idx) {
  adminData.resume.experience.splice(idx, 1);
  populateResumeTab();
};

window.deleteAward = function(idx) {
  adminData.resume.awards.splice(idx, 1);
  populateResumeTab();
};

/* =========================================================================
   7. News Tab Management
   ========================================================================= */
function populateNewsTab() {
  const list = document.getElementById('admin-news-list');
  if (!list || !adminData.news) return;

  list.innerHTML = adminData.news.map((item, idx) => `
    <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300">${item.date}</span>
        <p class="text-xs text-slate-200">${item.text}</p>
      </div>
      <button onclick="deleteNews(${idx})" class="text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
    </div>
  `).join('');

  if (window.lucide) window.lucide.createIcons();
}

window.openNewsModal = function() {
  const date = prompt("Enter announcement date (e.g. Sep 2026):", "Sep 2026");
  if (!date) return;
  const text = prompt("Enter announcement text:");
  if (!text) return;

  adminData.news.unshift({ date, text });
  populateNewsTab();
  showToast("News milestone added!", "success");
};

window.deleteNews = function(idx) {
  adminData.news.splice(idx, 1);
  populateNewsTab();
};

/* =========================================================================
   8. File Upload Helpers (Avatar, Resume PDF, Paper PDF)
   ========================================================================= */
window.handleAvatarUpload = async function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(evt) {
    const dataUrl = evt.target.result;
    document.getElementById('edit-avatar-preview').src = dataUrl;

    if (serverAvailable) {
      const res = await uploadFileToServer(file.name, dataUrl, 'img');
      if (res.success) {
        adminData.personal.avatar = res.filePath;
        showToast("Profile avatar saved to server!", "success");
        return;
      }
    }
    adminData.personal.avatar = dataUrl;
    showToast("Profile avatar updated!", "success");
  };
  reader.readAsDataURL(file);
};

window.handleCvUpload = async function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(evt) {
    const dataUrl = evt.target.result;

    if (serverAvailable) {
      const res = await uploadFileToServer('resume.pdf', dataUrl, 'docs');
      if (res.success) {
        adminData.personal.resumePdf = res.filePath;
        document.getElementById('current-cv-path').textContent = `Uploaded: ${res.filePath}`;
        showToast("Resume PDF saved directly to assets/docs/resume.pdf!", "success");
        return;
      }
    }
    adminData.personal.resumePdf = dataUrl;
    showToast("Resume PDF updated locally!", "success");
  };
  reader.readAsDataURL(file);
};

window.handlePaperPdfUpload = async function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(evt) {
    const dataUrl = evt.target.result;
    if (serverAvailable) {
      const res = await uploadFileToServer(file.name, dataUrl, 'docs');
      if (res.success) {
        document.getElementById('pub-pdf-url').value = res.filePath;
        showToast(`Paper PDF saved to ${res.filePath}`, "success");
        return;
      }
    }
    document.getElementById('pub-pdf-url').value = `assets/docs/${file.name}`;
    showToast(`PDF path set to assets/docs/${file.name}`, "info");
  };
  reader.readAsDataURL(file);
};

async function uploadFileToServer(filename, dataUrl, targetFolder) {
  try {
    const res = await fetch('/api/upload-file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}`
      },
      body: JSON.stringify({
        filename,
        fileData: dataUrl,
        targetFolder
      })
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.toString() };
  }
}

/* =========================================================================
   9. Save All Changes to Disk & Local Storage
   ========================================================================= */
window.saveAllChanges = async function() {
  // Sync profile tab inputs to adminData
  adminData.personal.name = document.getElementById('edit-name').value.trim();
  adminData.personal.title = document.getElementById('edit-title').value.trim();
  adminData.personal.affiliation = document.getElementById('edit-affiliation').value.trim();
  adminData.personal.institution = document.getElementById('edit-institution').value.trim();
  adminData.personal.location = document.getElementById('edit-location').value.trim();
  adminData.personal.email = document.getElementById('edit-email').value.trim();
  adminData.personal.bioSummary = document.getElementById('edit-bio-summary').value.trim();
  
  adminData.personal.aboutLong = document.getElementById('edit-about-long').value
    .split('\n\n')
    .map(p => p.trim())
    .filter(Boolean);

  adminData.personal.researchInterests = document.getElementById('edit-interests').value
    .split('\n')
    .map(i => i.trim())
    .filter(Boolean);

  // 1. Save to localStorage for instant browser preview
  localStorage.setItem('custom_portfolio_data', JSON.stringify(adminData));

  // 2. If server is running, write directly to js/portfolio-data.js on disk!
  if (serverAvailable) {
    try {
      const res = await fetch('/api/save-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}`
        },
        body: JSON.stringify({ portfolioData: adminData })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Changes saved directly to disk (portfolio-data.js)!", "success");
        return;
      }
    } catch (err) {
      console.warn("Could not save to disk via server, saved to browser cache instead", err);
    }
  }

  showToast("All changes saved! (Browser LocalStorage)", "success");
};

/* =========================================================================
   10. Export Data as portfolio-data.js File
   ========================================================================= */
window.exportDataJs = function() {
  saveAllChanges();
  const fileContent = `/**
 * =========================================================================
 * PORTFOLIO DATA CONFIGURATION (Exported from Admin Studio)
 * =========================================================================
 */

const PORTFOLIO_DATA = ${JSON.stringify(adminData, null, 2)};
`;

  const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio-data.js';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Exported portfolio-data.js file! Ready to upload to GitHub.", "info");
};

/* =========================================================================
   11. Password & Modal Helpers
   ========================================================================= */
window.handleChangePassword = async function(e) {
  e.preventDefault();
  const newPass = document.getElementById('new-admin-password').value;
  const confirmPass = document.getElementById('confirm-admin-password').value;

  if (newPass !== confirmPass) {
    alert("Passwords do not match!");
    return;
  }

  if (serverAvailable) {
    const res = await fetch('/api/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}`
      },
      body: JSON.stringify({ newPassword: newPass })
    });
    const data = await res.json();
    if (data.success) {
      showToast("Server master password updated!", "success");
      e.target.reset();
      return;
    }
  }

  localStorage.setItem('admin_custom_password', newPass);
  showToast("Master password updated successfully!", "success");
  e.target.reset();
};

window.closeModal = function(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
};

window.togglePasswordVisibility = function(inputId) {
  const input = document.getElementById(inputId);
  if (input) {
    input.type = input.type === 'password' ? 'text' : 'password';
  }
};

function showToast(message, type = "success") {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  let iconName = type === 'info' ? 'info' : 'check-circle-2';
  let iconColor = type === 'info' ? 'text-blue-400' : 'text-emerald-400';

  toast.className = `toast bg-slate-900 border border-slate-700 text-white shadow-xl`;
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-5 h-5 ${iconColor} shrink-0"></i>
    <span class="text-xs sm:text-sm font-medium">${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* =========================================================================
   12. Private Visitor & CV Download Analytics Dashboard (Owner Only)
   ========================================================================= */
let cachedVisitorLogs = [];
let currentVisitorFilter = 'all';

const GOOGLE_APPS_SCRIPT_TEMPLATE = `// =========================================================================
// PRIVATE VISITOR & CV DOWNLOAD TRACKER (Google Apps Script)
// 1. Open https://sheets.new -> Rename sheet -> Extensions -> Apps Script
// 2. Paste this code -> Save -> Deploy -> New deployment -> Web app
// 3. Execute as: "Me" | Who has access: "Anyone" -> Deploy -> Copy Web App URL
// Only YOU can view this Google Sheet in your Google Drive.
// =========================================================================
const OWNER_READ_KEY = "CHANGE_THIS_TO_YOUR_SECRET_KEY";
const ALERT_EMAIL = "gauravhareyramsinghyadav@gmail.com";

function getLogSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("VisitorLogs");
  if (!sheet) {
    sheet = ss.insertSheet("VisitorLogs");
    sheet.appendRow(["Timestamp", "Event", "Name", "Contact (Email / Mobile)", "Contact Type", "Target / File", "Device", "Page URL", "Referrer"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    const sheet = getLogSheet();
    const ts = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    const eventName = String(data.event || "Website Visit").slice(0, 80);
    const name = String(data.name || "").trim().slice(0, 120);
    const contact = String(data.contact || "").trim().slice(0, 120);
    const contactType = String(data.contactType || "Contact").slice(0, 30);
    const target = String(data.target || "").slice(0, 160);
    const device = String(data.device || "").slice(0, 160);
    const pageUrl = String(data.pageUrl || "").slice(0, 200);
    const referrer = String(data.referrer || "Direct").slice(0, 200);

    if (name && contact) {
      sheet.appendRow([ts, eventName, name, contact, contactType, target, device, pageUrl, referrer]);
      if (ALERT_EMAIL) {
        MailApp.sendEmail(
          ALERT_EMAIL,
          "[Portfolio Alert] " + eventName + " — " + name,
          "Event: " + eventName + "\\nVisitor Name: " + name + "\\nContact (" + contactType + "): " + contact + "\\nTime (IST): " + ts + "\\nTarget: " + target + "\\nDevice: " + device + "\\nReferrer: " + referrer
        );
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const key = (e && e.parameter && e.parameter.key) ? String(e.parameter.key) : "";
  if (!OWNER_READ_KEY || OWNER_READ_KEY === "CHANGE_THIS_TO_YOUR_SECRET_KEY" || key !== OWNER_READ_KEY) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Unauthorized" })).setMimeType(ContentService.MimeType.JSON);
  }
  const sheet = getLogSheet();
  const rows = sheet.getDataRange().getValues();
  rows.shift();
  const logs = rows.reverse().map(function(r) {
    return {
      timestamp: r[0] || "",
      event: r[1] || "",
      name: r[2] || "",
      contact: r[3] || "",
      contactType: r[4] || "",
      target: r[5] || "",
      device: r[6] || "",
      pageUrl: r[7] || "",
      referrer: r[8] || ""
    };
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, logs: logs })).setMimeType(ContentService.MimeType.JSON);
}`;

async function populateVisitorsTabSettings() {
  if (!adminData.visitorTracking) {
    adminData.visitorTracking = {
      enabled: true,
      endpointUrl: '',
      gateTitle: "Welcome to Gaurav's Portfolio",
      gateSubtitle: "Please enter your name and email or mobile number to access my profile, research manuscripts, and CV."
    };
  }
  const enabledEl = document.getElementById('edit-tracking-enabled');
  const endpointEl = document.getElementById('edit-tracking-endpoint');
  if (enabledEl) enabledEl.checked = adminData.visitorTracking.enabled !== false;
  if (endpointEl) endpointEl.value = adminData.visitorTracking.endpointUrl || '';

  if (serverAvailable) {
    try {
      const res = await fetch('/api/tracker-settings', {
        headers: { 'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}` }
      });
      const data = await res.json();
      if (data.success) {
        const sheetInput = document.getElementById('edit-private-sheet-url');
        const openBtn = document.getElementById('open-sheet-btn');
        if (sheetInput) sheetInput.value = data.googleSheetUrl || '';
        if (openBtn && data.googleSheetUrl) {
          openBtn.href = data.googleSheetUrl;
          openBtn.classList.remove('hidden');
        }
      }
    } catch (e) {}
  }
}

window.loadVisitorLogs = async function() {
  const tbody = document.getElementById('visitor-logs-tbody');
  if (!serverAvailable) {
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="5" class="py-8 px-4 text-center text-amber-300">Start local server (<code>python server.py</code>) to view private visitor &amp; CV logs.</td></tr>';
    }
    return;
  }

  try {
    const endpoint = (adminData && adminData.visitorTracking && adminData.visitorTracking.endpointUrl) || '';
    const qs = endpoint ? `?endpoint=${encodeURIComponent(endpoint)}` : '';
    const res = await fetch(`/api/visitor-logs${qs}`, {
      headers: { 'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}` }
    });
    const data = await res.json();
    if (!data.success) {
      showToast(data.message || 'Could not load visitor logs', 'info');
      return;
    }

    cachedVisitorLogs = Array.isArray(data.logs) ? data.logs : [];
    const badge = document.getElementById('tab-badge-visitors');
    if (badge) badge.textContent = cachedVisitorLogs.length;

    updateVisitorKpis();
    renderVisitorLogsTable();
  } catch (err) {
    console.warn('Error loading visitor logs:', err);
  }
};

function updateVisitorKpis() {
  const total = cachedVisitorLogs.length;
  const uniqueContacts = new Set(cachedVisitorLogs.map(l => (l.contact || '').toLowerCase().trim()).filter(Boolean)).size;
  const cvCount = cachedVisitorLogs.filter(l => (l.event || '').toLowerCase().includes('cv')).length;
  const visitCount = cachedVisitorLogs.filter(l => (l.event || '').toLowerCase().includes('visit')).length;

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('kpi-total-events', total);
  setTxt('kpi-unique-visitors', uniqueContacts);
  setTxt('kpi-cv-downloads', cvCount);
  setTxt('kpi-site-visits', visitCount);
}

window.setVisitorFilter = function(filter) {
  currentVisitorFilter = filter;
  document.querySelectorAll('.vfilter-btn').forEach(btn => {
    const active = btn.getAttribute('data-vfilter') === filter;
    btn.className = active
      ? 'vfilter-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 text-white cursor-pointer'
      : 'vfilter-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer';
  });
  renderVisitorLogsTable();
};

function escapeHtmlSafe(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

window.renderVisitorLogsTable = function() {
  const tbody = document.getElementById('visitor-logs-tbody');
  if (!tbody) return;

  const q = ((document.getElementById('visitor-search-input') || {}).value || '').toLowerCase().trim();
  const rows = cachedVisitorLogs.filter(item => {
    const ev = (item.event || '').toLowerCase();
    if (currentVisitorFilter === 'cv' && !ev.includes('cv')) return false;
    if (currentVisitorFilter === 'visit' && !ev.includes('visit')) return false;
    if (!q) return true;
    return (item.name || '').toLowerCase().includes(q)
      || (item.contact || '').toLowerCase().includes(q)
      || ev.includes(q)
      || (item.device || '').toLowerCase().includes(q);
  });

  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-10 px-4 text-center text-slate-500">No visitor or CV download events recorded yet.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(item => {
    const ev = item.event || 'Visit';
    let badgeCls = 'bg-blue-500/15 text-blue-300 border-blue-500/30';
    if (ev.includes('Download')) badgeCls = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    else if (ev.includes('View')) badgeCls = 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
    else if (ev.includes('Print')) badgeCls = 'bg-violet-500/15 text-violet-300 border-violet-500/35';
    else if (ev.includes('Return')) badgeCls = 'bg-amber-500/15 text-amber-300 border-amber-500/35';

    return `
      <tr class="hover:bg-slate-900/50 transition-colors">
        <td class="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">${escapeHtmlSafe(item.timestamp)}</td>
        <td class="py-3 px-4 whitespace-nowrap">
          <span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${badgeCls}">${escapeHtmlSafe(ev)}</span>
        </td>
        <td class="py-3 px-4 font-semibold text-white">${escapeHtmlSafe(item.name)}</td>
        <td class="py-3 px-4">
          <span class="text-slate-200 font-mono text-[11.5px]">${escapeHtmlSafe(item.contact)}</span>
          <span class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">${escapeHtmlSafe(item.contactType || '')}</span>
        </td>
        <td class="py-3 px-4 text-slate-400 text-[11px]">
          <div>${escapeHtmlSafe(item.target || '-')}</div>
          <div class="text-[10px] text-slate-500">${escapeHtmlSafe(item.device || '')}</div>
        </td>
      </tr>
    `;
  }).join('');
};

window.saveTrackerConfiguration = async function() {
  if (!adminData.visitorTracking) adminData.visitorTracking = {};
  const enabledEl = document.getElementById('edit-tracking-enabled');
  const endpointEl = document.getElementById('edit-tracking-endpoint');
  const sheetUrl = (document.getElementById('edit-private-sheet-url') || {}).value || '';
  const readKey = (document.getElementById('edit-owner-read-key') || {}).value || '';

  adminData.visitorTracking.enabled = enabledEl ? enabledEl.checked : true;
  adminData.visitorTracking.endpointUrl = endpointEl ? endpointEl.value.trim() : '';

  if (serverAvailable) {
    try {
      await fetch('/api/tracker-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}`
        },
        body: JSON.stringify({ googleSheetUrl: sheetUrl.trim(), ownerReadKey: readKey.trim() })
      });
    } catch (e) {}
  }

  await saveAllChanges();
  populateVisitorsTabSettings();
  loadVisitorLogs();
};

window.copyGoogleAppsScript = function() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE).then(() => {
      showToast('Google Apps Script copied! Paste it into Extensions -> Apps Script in your private Google Sheet.', 'success');
    });
  } else {
    window.prompt('Copy Google Apps Script:', GOOGLE_APPS_SCRIPT_TEMPLATE);
  }
};

window.exportVisitorLogsCsv = function() {
  if (!cachedVisitorLogs.length) {
    showToast('No logs to export yet.', 'info');
    return;
  }
  const headers = ['Timestamp', 'Event', 'Name', 'Contact', 'ContactType', 'Target', 'Device', 'Referrer'];
  const csvRows = [headers.join(',')].concat(cachedVisitorLogs.map(r =>
    [r.timestamp, r.event, r.name, r.contact, r.contactType, r.target, r.device, r.referrer]
      .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')
  ));
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gaurav_portfolio_visitor_cv_logs.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Exported visitor & CV logs as CSV!', 'success');
};

window.clearLocalVisitorLogs = async function() {
  if (!confirm('Clear local test visitor logs on this computer? (Your private Google Sheet will NOT be affected.)')) return;
  if (!serverAvailable) return;
  try {
    await fetch('/api/clear-visitor-logs', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${sessionStorage.getItem('admin_token') || ''}` }
    });
    showToast('Local test logs cleared.', 'info');
    loadVisitorLogs();
  } catch (e) {}
};
