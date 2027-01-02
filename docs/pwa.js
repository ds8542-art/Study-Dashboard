// The original file:// dashboard still works without installation or a server.
if (location.protocol !== 'file:' && window.isSecureContext) {
  setupInstall();
  setupOffline();
}

function setupInstall() {
  const button = document.querySelector('#install-app');
  const help = document.querySelector('#install-help');
  const standalone = matchMedia('(display-mode: standalone)');
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installPrompt;

  function refreshButton() {
    button.hidden = standalone.matches || navigator.standalone || (!installPrompt && !appleMobile);
    help.hidden = true;
    if (appleMobile) button.setAttribute('aria-expanded', 'false');
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    refreshButton();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    button.hidden = help.hidden = true;
  });
  standalone.addEventListener('change', refreshButton);
  button.addEventListener('click', async () => {
    if (!installPrompt) {
      help.hidden = !help.hidden;
      button.setAttribute('aria-expanded', String(!help.hidden));
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    refreshButton();
    await prompt.prompt();
  });
  refreshButton();
}

async function setupOffline() {
  const status = document.querySelector('#connection-status');
  const notice = document.querySelector('#app-update');
  let unavailable = !('serviceWorker' in navigator);

  function showConnection() {
    status.textContent = unavailable ? 'Offline access unavailable. Reopen online to retry.'
      : !navigator.onLine ? 'Offline — you can keep working on this device.' : '';
    status.hidden = !status.textContent;
  }
  window.addEventListener('online', showConnection);
  window.addEventListener('offline', showConnection);
  showConnection();
  if (unavailable) return;

  let registration;
  try {
    registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  } catch {
    unavailable = true;
    showConnection();
    return;
  }

  function watchInstall(worker) {
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) notice.hidden = false;
      if (worker.state === 'redundant' && !registration.active) {
        unavailable = true;
        showConnection();
      }
    });
  }
  notice.hidden = !registration.waiting;
  watchInstall(registration.installing);
  registration.addEventListener('updatefound', () => watchInstall(registration.installing));

  let reloadRequested = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    notice.hidden = true;
    // Never interrupt a different open tab, or reload on the initial installation.
    if (reloadRequested) location.reload();
  });
  document.querySelector('#update-later').addEventListener('click', () => notice.hidden = true);
  document.querySelector('#update-now').addEventListener('click', () => {
    if (!registration.waiting) return;
    const fields = document.querySelectorAll('#task-form input, #task-notes, .subtask-form textarea, #seed-input');
    const hasDraft = [...fields].some(field => field.type === 'checkbox' ? field.checked : field.value.trim());
    if ((hasDraft || !document.querySelector('#storage-message').hidden) &&
        !confirm('Updating reloads the dashboard. Unsaved changes will be lost. Continue?')) return;
    reloadRequested = true;
    registration.waiting.postMessage('ACTIVATE_UPDATE');
  });

  function checkForUpdate() {
    if (navigator.onLine) registration.update().catch(() => { /* Retry on the next visit. */ });
  }
  window.addEventListener('online', checkForUpdate);
  setInterval(() => {
    if (!document.hidden) checkForUpdate();
  }, 60 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkForUpdate();
  });
}
