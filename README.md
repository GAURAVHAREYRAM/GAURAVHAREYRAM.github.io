# Gaurav Hareyram - Academic & Professional Portfolio Website

A modern, responsive personal website designed to showcase your biography, curriculum vitae / resume, scholarly research papers (with one-click BibTeX copying, abstract viewer, and search), interactive photo gallery with a lightbox modal, and an **Owner-Only Admin Portal** for live editing and uploads.

---

## 🌟 Key Features

- **Owner-Only Admin Portal (`admin.html` / `server.py`)**:
  - Secured with a **Master Password** (default: `admin2026`).
  - Public visitors can only view your portfolio (read-only).
  - You can edit your personal details, biography, research interests, and social handles visually.
  - **Upload Research Papers & PDFs**: Add paper titles, venues, abstracts, BibTeX, and upload PDFs directly from your computer.
  - **Upload Photos**: Drag-and-drop or select photos from your computer to add to the gallery with custom album tags and captions.
  - **Upload Resume PDF**: Replace your CV with one click (`resume.pdf`).
  - **Direct Save & Export**: Saves directly to disk when running `python server.py`, with an instant 1-click **Export `portfolio-data.js`** button for GitHub Pages / Netlify deployment.
- **Academic Scholar Showcase**:
  - Filter publications by category: *All*, *Journals*, *Conferences*, *Preprints*.
  - Instant live search by title, author name, conference venue, or year.
  - 1-click **BibTeX citation copy** to clipboard with toast notifications.
  - Collapsible **Abstract drawers** for inline reading.
  - Direct **PDF download** and DOI/code links.
- **Interactive Resume / CV**:
  - Formatted timeline for Education and Professional/Research Experience.
  - Categorized Technical and Research Skills.
  - Scholastic Awards and Honors.
  - Dedicated **Download PDF** button.
  - **Print CV**: Specialized print stylesheet (`@media print`) so clicking "Print CV" or pressing `Ctrl + P` generates a clean, professional paper or PDF resume directly from your browser.
- **Interactive Photo Gallery & Lightbox**:
  - Filter photos by category (*Conferences*, *Lab*, *Presentations*, *Campus*).
  - Click any photo to open full-screen lightbox with captions and keyboard navigation (`Left`, `Right`, `Esc`).
- **Modern Design**:
  - Dark Mode and Light Mode toggle with auto-detection and persistence (`localStorage`).
  - Mobile responsive drawer navigation.
  - Smooth scrolling and accessible semantic HTML.

---

## 🚀 How to Run & Access the Admin Portal

### Step 1: Start the Local Server
Open PowerShell in the `portfolio-website` folder:
```powershell
cd C:\Users\GAURAVHAREYRAM\.gemini\antigravity\scratch\portfolio-website
python server.py
```

You will see:
```
======================================================================
   PORTFOLIO WEBSITE & SECURE ADMIN SERVER
======================================================================
 * Serving website at:       http://localhost:8000
 * Admin Portal at:          http://localhost:8000/admin.html
 * Default Admin Password:   admin2026
   (You can change the password anytime inside the Admin Portal)
======================================================================
```

### Step 2: Open the Website or Admin Studio
- **Public Website**: [http://localhost:8000](http://localhost:8000)
- **Admin Studio**: [http://localhost:8000/admin.html](http://localhost:8000/admin.html)
  *(Or press `Ctrl + Shift + A` on any page to immediately open the Admin Portal!)*

### Step 3: Enter Your Password
- Enter `admin2026` (or your updated password).
- Click **Unlock Admin Dashboard**.

---

## ✏️ How to Edit & Upload Your Data

Once logged into the Admin Studio, you have dedicated tabs for every part of your website:

### 1. Personal Information & Bio
- Edit your Name, Title, Institution, Affiliation, Location, and Email.
- Upload your **Profile Picture / Avatar** directly from your PC.
- Edit your Bio Summary (Hero section) and full narrative.
- Update your social links (Google Scholar, GitHub, LinkedIn, ORCID, Twitter/X).

### 2. Scholar Papers & Publications
- Click **"Add New Paper"**.
- Fill in Title, Authors, Journal/Conference name, Year, and Abstract.
- Click **"Upload PDF"** to select a paper PDF from your computer. It automatically saves into `assets/docs/` and links it.
- Paste your BibTeX snippet.
- Click **"Save Publication"**.

### 3. Photo Gallery
- Click **"Upload New Photo"**.
- Select any JPG, PNG, or WebP photo from your computer.
- Enter Title, Category (e.g. *Conferences*, *Lab*, *Presentations*, *Campus*), Date, and Caption.
- Click **"Add to Gallery"**.

### 4. Resume / CV
- Click **"Upload New Resume PDF"** to upload your latest `resume.pdf`.
- Add, edit, or delete Education degrees, Work experience items, Skills, and Awards.

### 5. Saving Your Changes
- Click the green **"Save Changes"** button in the top right corner.
- When running `server.py`, your changes are **automatically saved directly into `js/portfolio-data.js` and files are stored on your hard drive!**

### 6. Changing Your Master Password
- Go to the **Security & Password** tab.
- Enter your new password and click **Update Master Password**.

---

## 🌐 Publishing Online for Free

When you are ready to publish your website publicly (e.g. to GitHub Pages or Netlify):

### Option A: GitHub Pages
1. In the Admin Studio, click **"Export JS"** (or use your already saved `js/portfolio-data.js`).
2. Push or upload the `portfolio-website` files to a GitHub repository named `<your-username>.github.io`.
3. In repository **Settings** > **Pages**, enable GitHub Pages.
4. Your website will be live at `https://<your-username>.github.io`.
   *(Public visitors will only see your public profile; they cannot edit your site without your password!)*

### Option B: Netlify / Vercel
1. Simply drag and drop the `portfolio-website` folder directly onto the Netlify dashboard.
2. Your portfolio is instantly online with free SSL!
