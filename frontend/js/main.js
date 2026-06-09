// HireAxis ATS — Entry point
// Imports all modules, registers window-callable functions (needed for
// inline onclick handlers in HTML template strings), and boots the app.

import { Api }                          from './api.js';
import { S, currentUser, setCurrentUser, clearCurrentUser } from './state.js';
import { notify, loading, pageContent } from './helpers.js';
import { openModal, closeModal }        from './modal.js';
import { canAccess, doLogin, doLogout, launchApp, ADMIN_PAGES, RECRUITER_PAGES } from './auth.js';
import { renderAccessDenied, openSidebar, closeSidebar } from './nav.js';
import { handleModalResume, extractIntoModal } from './resume-parser.js';

import { renderDashboard }              from './pages/dashboard.js';
import { renderReports }                from './pages/reports.js';
import { renderJobs, refreshJobList, changeJobStatus, deleteJob,
         openJob, toggleRecruiter, openAddJob, toggleReplacementField, saveAddJob } from './pages/jobs.js';
import { renderCandidates, refreshCandidateTable, deleteCandidate,
         openCandidate, updateCandStatus, saveNotes, saveHireDate,
         linkCandidateJob, openAddCandidate, saveAddCandidate } from './pages/candidates.js';
import { renderInterviews, refreshInterviewList, openAddInterview,
         saveAddInterview, deleteInterview }  from './pages/interviews.js';
import { renderPipeline }               from './pages/pipeline.js';
import { renderUpload, handlePageResumeUpload, aiExtractPage } from './pages/upload.js';
import { renderJDMatch, runMatch }      from './pages/jd-match.js';
import { renderInterviewGen, prefillIntRole, generateQs, copyQs } from './pages/interview-gen.js';
import { renderNaukri, handleNaukriCSV, openAddNaukriJob, saveNaukriJob } from './pages/naukri.js';
import { renderEmailHub, loadEmailTemplate, quickLoadTemplate,
         prefillEmailCandidate, openEmailClient, copyEmailBody } from './pages/email-hub.js';
import { renderUsers, openAddUser, saveNewUser, toggleUser,
         openResetPW, doResetPW, deleteUser } from './pages/users.js';
import { renderSettings, saveSettings, exportCSV } from './pages/settings.js';

// ── Page registry ────────────────────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard:      'Dashboard',
  reports:        'Reports & Analytics',
  jobs:           'Job Requisitions',
  candidates:     'Candidates',
  interviews:     'Interview Management',
  pipeline:       'Hiring Pipeline',
  upload:         'Upload & Parse Resumes',
  'jd-match':     'JD Matching',
  'interview-gen':'Interview Q&A Generator',
  naukri:         'Naukri Connect',
  'email-hub':    'Email Hub',
  users:          'User Management',
  settings:       'Settings',
};

const PAGE_RENDERERS = {
  dashboard:       renderDashboard,
  reports:         renderReports,
  jobs:            renderJobs,
  candidates:      renderCandidates,
  interviews:      renderInterviews,
  pipeline:        renderPipeline,
  upload:          renderUpload,
  'jd-match':      renderJDMatch,
  'interview-gen': renderInterviewGen,
  naukri:          renderNaukri,
  'email-hub':     renderEmailHub,
  users:           renderUsers,
  settings:        renderSettings,
};

// ── Navigation ───────────────────────────────────────────────────────────────
export function showPage(page) {
  if (!canAccess(page)) { renderAccessDenied(page); return; }
  S.clear();
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  document.getElementById('page-title').textContent = PAGE_TITLES[page] || page;
  document.getElementById('topbar-actions').innerHTML = '';
  if (PAGE_RENDERERS[page]) PAGE_RENDERERS[page]();
}

// ── Window registrations (needed for inline onclick in HTML templates) ────────
// Auth / nav
window.doLogin               = doLogin;
window.doLogout              = doLogout;
window.showPage              = showPage;
window.openSidebar           = openSidebar;
window.closeSidebar          = closeSidebar;
window.closeModal            = closeModal;

// Jobs
window.openJob               = openJob;
window.changeJobStatus       = changeJobStatus;
window.deleteJob             = deleteJob;
window.openAddJob            = openAddJob;
window.saveAddJob            = saveAddJob;
window.toggleRecruiter       = toggleRecruiter;
window.toggleReplacementField = toggleReplacementField;

// Candidates
window.openCandidate         = openCandidate;
window.deleteCandidate       = deleteCandidate;
window.updateCandStatus      = updateCandStatus;
window.saveNotes             = saveNotes;
window.saveHireDate          = saveHireDate;
window.linkCandidateJob      = linkCandidateJob;
window.openAddCandidate      = openAddCandidate;
window.saveAddCandidate      = saveAddCandidate;

// List refreshers (called from inline onclick in some templates)
window.refreshJobList           = refreshJobList;
window.refreshCandidateTable    = refreshCandidateTable;
window.refreshInterviewList     = refreshInterviewList;

// Interviews
window.openAddInterview      = openAddInterview;
window.saveAddInterview      = saveAddInterview;
window.deleteInterview       = deleteInterview;

// Upload / resume
window.handlePageResumeUpload = handlePageResumeUpload;
window.aiExtractPage         = aiExtractPage;
window.handleModalResume     = handleModalResume;
window.extractIntoModal      = extractIntoModal;

// JD match
window.runMatch              = runMatch;

// Q&A generator
window.prefillIntRole        = prefillIntRole;
window.generateQs            = generateQs;
window.copyQs                = copyQs;

// Naukri
window.handleNaukriCSV       = handleNaukriCSV;
window.openAddNaukriJob      = openAddNaukriJob;
window.saveNaukriJob         = saveNaukriJob;

// Email hub
window.loadEmailTemplate     = loadEmailTemplate;
window.quickLoadTemplate     = quickLoadTemplate;
window.prefillEmailCandidate = prefillEmailCandidate;
window.openEmailClient       = openEmailClient;
window.copyEmailBody         = copyEmailBody;

// Users
window.openAddUser           = openAddUser;
window.saveNewUser           = saveNewUser;
window.toggleUser            = toggleUser;
window.openResetPW           = openResetPW;
window.doResetPW             = doResetPW;
window.deleteUser            = deleteUser;

// Settings
window.saveSettings          = saveSettings;
window.exportCSV             = exportCSV;

// ── Global event listeners ───────────────────────────────────────────────────
// Login on Enter key
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !document.getElementById('login-page').classList.contains('hidden')
      && ['login-email','login-pass'].includes(document.activeElement?.id)) {
    doLogin();
  }
});

// Escape: close modal + sidebar
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeSidebar(); }
});

// Auto-close sidebar when nav item tapped on mobile
document.addEventListener('click', e => {
  if (e.target.closest('.nav-item') && window.innerWidth <= 768) closeSidebar();
});

// ── Boot ──────────────────────────────────────────────────────────────────────
const _saved = Api.currentUser();
if (_saved && Api.isLoggedIn()) {
  setCurrentUser(_saved);
  launchApp();
}
