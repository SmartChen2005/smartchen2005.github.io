import { studies, experimentURL, studyEdition, studyImageURL, studyVersions } from './catalogue.mjs?rev=20261231-film';

const dialog = document.querySelector('.study-dialog');
const close = document.querySelector('#close-study');
const slot = document.querySelector('#frame-slot');
const stage = document.querySelector('.preview-stage');
const status = document.querySelector('#preview-status');
const editionLabel = document.querySelector('#edition-current');
let current, opener, frame, timeout;

function stopPreview() {
  clearTimeout(timeout);
  // Removing the browsing context also retires its graphics, timers and input listeners.
  frame?.remove(); frame = null;
  slot.replaceChildren();
  stage.setAttribute('aria-busy', 'false');
  status.textContent = '';
  document.querySelector('#study-poster').hidden = false;
}

function openStudy(study, source) {
  opener = source;
  stage.dataset.world = study.world;
  document.querySelector('#study-number').textContent = `FIG. ${study.number}`;
  document.querySelector('#study-title').textContent = study.title;
  for (const picker of dialog.querySelectorAll('[data-editions]')) picker.hidden = picker.dataset.editions !== study.id;
  for (const panel of document.querySelectorAll('[data-panel]')) panel.hidden = panel.dataset.panel !== study.id;
  dialog.showModal(); dialog.scrollTop = 0; close.focus({preventScroll:true});
  const selected = studyVersions(study).find(version => experimentURL(version) === source.getAttribute('href'));
  startPreview(selected || study);
}

for (const picker of dialog.querySelectorAll('[data-editions]')) {
  const versions = studyVersions(studies.find(study => study.id === picker.dataset.editions));
  for (const button of picker.querySelectorAll('[data-edition]')) {
    button.addEventListener('click', () => {
      const version = versions.find(item => item.edition === button.dataset.edition);
      if (version.edition !== current.edition) startPreview(version);
      dialog.scrollTop = 0;
      if (button.matches(':focus-visible')) stage.focus({preventScroll:true});
    });
  }
}

function startPreview(study) {
  stopPreview();
  current = study;
  const poster = document.querySelector('#study-poster');
  poster.src = studyImageURL(study); poster.alt = study.alt;
  document.querySelector('#preview-instruction').textContent = study.instruction;
  document.querySelector('#new-page-link').href = experimentURL(study);
  editionLabel.hidden = !study.editionLabel;
  editionLabel.textContent = study.editionLabel ? `${study.editionLabel} · ${study.edition.slice(0,10).replaceAll('-', '.')}` : '';
  for (const button of dialog.querySelectorAll('[data-edition]')) {
    button.setAttribute('aria-pressed', String(button.dataset.edition === study.edition));
  }
  stage.setAttribute('aria-busy', 'true');
  status.textContent = 'Loading interaction…';
  const activeFrame = document.createElement('iframe');
  frame = activeFrame;
  activeFrame.title = `${current.title} — preserved ${studyEdition(current).slice(0,10)}`;
  activeFrame.src = experimentURL(current);
  // The preserved card retains its own explicit sensor-permission flow.
  activeFrame.allow = 'fullscreen';
  activeFrame.addEventListener('load', () => {
    if (frame !== activeFrame || !dialog.open) return;
    try { if (activeFrame.contentDocument?.body?.dataset.ready === 'true') revealPreview(); }
    catch { status.textContent = 'Preview unavailable. Use Open in New Page to reload the experiment.'; }
  });
  timeout = setTimeout(() => {
    if (frame !== activeFrame) return;
    stage.setAttribute('aria-busy', 'false');
    status.textContent = 'This experiment is taking longer to load. Use Open in New Page to reload it.';
  }, 12000);
  slot.append(activeFrame);
}

function revealPreview() {
  if(!frame || !dialog.open)return;
  clearTimeout(timeout);stage.setAttribute('aria-busy','false');
  frame.dataset.ready='true';status.textContent='';
  document.querySelector('#study-poster').hidden=true;
}
window.addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==frame?.contentWindow)return;
  if(event.data?.type==='figures-lab-ready')revealPreview();
  if(event.data?.type==='figures-lab-close')dialog.close();
});

if (typeof dialog.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-study]')) link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const study = studies.find(item => item.id === link.dataset.study);
    if (!study) return;
    event.preventDefault(); openStudy(study, link);
  });
}
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close(); } });
dialog.addEventListener('close', () => { stopPreview(); opener?.focus({preventScroll:true}); });
window.addEventListener('pagehide', stopPreview);

const viewSwitch = document.querySelector('.view-switch');
viewSwitch.hidden = false;
for (const button of viewSwitch.querySelectorAll('button')) button.addEventListener('click', () => {
  const chronology = button.dataset.view === 'chronology';
  document.querySelector('#index-view').hidden = chronology;
  document.querySelector('#chronology-view').hidden = !chronology;
  document.querySelector('#view-label').textContent = chronology ? 'Chronology' : 'Index';
  for(const item of viewSwitch.querySelectorAll('button')) item.setAttribute('aria-pressed',String(item===button));
});
