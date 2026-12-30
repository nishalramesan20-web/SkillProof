'use strict';
(() => {
let installPrompt = null;
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function updateInstallButtons() {
  document.querySelectorAll('.install-app').forEach(button => { button.hidden = standalone(); });
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault(); installPrompt = event; updateInstallButtons();
});
window.addEventListener('appinstalled', () => { installPrompt = null; updateInstallButtons(); });
document.querySelectorAll('.install-app').forEach(button => button.addEventListener('click', async () => {
  if (installPrompt) {
    const prompt = installPrompt; installPrompt = null;
    try { await prompt.prompt(); await prompt.userChoice; } catch { showInstallHelp(); }
  } else showInstallHelp();
}));
function showInstallHelp() {
  const dialog = document.createElement('dialog');
  dialog.className = 'calendar-dialog';
  const title = document.createElement('h3'); title.textContent = 'Install SkillProof';
  const help = document.createElement('p');
  help.textContent = 'On Android, open the browser menu and choose Install app or Add to Home screen. On iPhone, open Safari, tap Share, then Add to Home Screen. Installation needs HTTPS or localhost.';
  const close = document.createElement('button'); close.textContent = 'Close';
  close.addEventListener('click', () => { dialog.close(); dialog.remove(); });
  dialog.addEventListener('cancel', () => dialog.remove());
  dialog.append(title, help, close); document.body.append(dialog); dialog.showModal();
}
updateInstallButtons();
const menu = document.getElementById('mobileMenu');
const navigation = document.getElementById('nav');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); navigation.classList.remove('menu-open'); }
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('menu-open', open);
});
navigation.addEventListener('click', event => { if (event.target.closest('button')) closeMenu(); });
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
})();
