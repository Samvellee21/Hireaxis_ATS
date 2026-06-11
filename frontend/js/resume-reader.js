// HireAxis ATS — PDF / DOCX / TXT reader
// Non-module script: depends on pdfjsLib and mammoth from CDN.
// Exposes waitForParsers() and readAnyFile() on window.

// ============================================================
// SWIFT ATS v3 — UNIVERSAL RESUME PARSER
// Supports: PDF, DOCX, DOC, TXT, RTF — fully client-side
// ============================================================
(function initPDFWorker() {
  function trySet() {
if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
} else { setTimeout(trySet, 200); }
  }
  trySet();
})();

function waitForParsers() {
  return new Promise((resolve) => {
let attempts = 0;
function check() {
  attempts++;
  if ((typeof pdfjsLib !== 'undefined') && (typeof mammoth !== 'undefined')) { resolve(); return; }
  if (attempts > 40) { resolve(); return; }
  setTimeout(check, 200);
}
check();
  });
}

function readAsText(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = e => res(e.target.result || ''); r.onerror = () => rej(new Error('Read failed')); r.readAsText(file, 'UTF-8'); }); }

async function readPDF(file) {
  if (typeof pdfjsLib === 'undefined') throw new Error('PDF.js not available');
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true });
  const pdf = await loadingTask.promise;
  let fullText = '';
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
const page = await pdf.getPage(pageNum);
const textContent = await page.getTextContent();
const items = [...textContent.items].sort((a, b) => { const yDiff = b.transform[5] - a.transform[5]; if (Math.abs(yDiff) > 3) return yDiff; return a.transform[4] - b.transform[4]; });
let lastY = null, lineText = '';
for (const item of items) {
  const y = Math.round(item.transform[5]); const str = (item.str || '').trim();
  if (!str) continue;
  if (lastY !== null && Math.abs(y - lastY) > 4) { if (lineText.trim()) fullText += lineText.trim() + '\n'; lineText = ''; }
  lineText += (lineText ? ' ' : '') + str; lastY = y;
}
if (lineText.trim()) fullText += lineText.trim() + '\n'; fullText += '\n';
  }
  return fullText.trim();
}

async function readDOCX(file) {
  if (typeof mammoth === 'undefined') throw new Error('mammoth.js not available');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return (result.value || '').trim();
}

async function readRTF(file) {
  const raw = await readAsText(file);
  return raw.replace(/\{\\[^{}]*\}/g, ' ').replace(/\\[a-z]+\-?\d*\s?/gi, ' ').replace(/[{}\\]/g, ' ').replace(/\s+/g, ' ').trim();
}

async function readAnyFile(file) {
  const name = (file.name || '').toLowerCase(); const type = (file.type || '').toLowerCase();
  if (type === 'text/plain' || name.endsWith('.txt')) return readAsText(file);
  if (type === 'application/pdf' || name.endsWith('.pdf')) return readPDF(file);
  if (type.includes('wordprocessingml') || name.endsWith('.docx')) return readDOCX(file);
  if (type === 'application/msword' || name.endsWith('.doc')) { try { return await readDOCX(file); } catch (e) { return readAsText(file); } }
  if (name.endsWith('.rtf')) return readRTF(file);
  return readAsText(file);
}

window.waitForParsers = waitForParsers;
window.readAnyFile    = readAnyFile;
