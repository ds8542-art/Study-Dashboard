(async () => {
  const el = name => document.getElementById('sync-' + name);
  const open = el('open'), login = el('login'), out = el('out');
  const local = el('local'), cloud = el('cloud'), retry = el('retry');
  const config = window.dashboardFirebaseConfig;
  const manage = el('manage');
  open.onclick = manage.onclick = () => el('dialog').showModal();
  // Keep routine background saves from shifting the dashboard on every edit.
  let synced = false;
  function status(label, message) {
    if (label === 'Synced') synced = true;
    if (['Sync', 'Sync setup', 'Sync paused', 'Review sync'].includes(label)) synced = false;
    open.hidden = synced;
    manage.hidden = !synced;
    manage.textContent = label + ' · Manage sync';
    open.textContent = label;
    el('status').textContent = message;
  }
  if (!config) {
    status('Sync setup', 'Tasks are local. Connect a Firebase Web app to enable sync.');
    return;
  }

  let account, stop, timer, busy = false, version = 0;
  function reset() {
    version++;
    clearTimeout(timer);
    stop?.();
    stop = null;
    local.hidden = cloud.hidden = retry.hidden = true;
  }
  function failed(error) {
    reset();
    retry.hidden = false;
    status('Sync paused', 'Your local list is unchanged. Check your connection and Firebase setup. ' +
      (error.code || error.message));
  }
  try {
    const sdk = 'https://www.gstatic.com/firebasejs/11.10.0/';
    const [app, authApi, dbApi] = await Promise.all(
      ['app', 'auth', 'firestore'].map(name => import(sdk + 'firebase-' + name + '.js'))
    );
    const firebase = app.initializeApp(config);
    const auth = authApi.getAuth(firebase);
    const db = dbApi.getFirestore(firebase);
    const baseKey = storageKey + ':sync:' + config.projectId;

    // Another tab can advance storage before this tab receives its snapshot.
    // Keep this tab's own baseline so stale tasks aren't uploaded as edits.
    let saved = JSON.parse(localStorage.getItem(baseKey) || 'null');
    function remember(list) {
      saved = { uid: account.uid, list };
      localStorage.setItem(baseKey, JSON.stringify(saved));
    }
    function read(snapshot) {
      if (!snapshot.exists()) return null;
      return JSON.stringify(normalizeTasks(JSON.parse(snapshot.data().list)));
    }
    function watch() {
      reset();
      if (!account || busy) return;
      const current = version;
      const ref = dbApi.doc(db, 'users', account.uid, 'dashboard', 'tasks');
      status('Connecting…', account.email + ' — waiting for the server.');
      stop = dbApi.onSnapshot(ref, { includeMetadataChanges: true }, snapshot => {
        if (version !== current || busy) return;
        if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
          status('Sync pending', 'Waiting for a server connection. Changes stay on this device.');
          return;
        }
        try {
          const remote = read(snapshot);
          const here = JSON.stringify(normalizeTasks(tasks));
          const base = saved?.uid === account.uid ? saved.list : null;
          local.hidden = cloud.hidden = true;
          if (!storageMessage.hidden) throw Error('Resolve the local storage error first.');
          if (remote === here) {
            remember(here);
            status('Synced', 'Tasks synced with ' + account.email);
          } else if (remote === base && (!saved || saved.uid === account.uid || !tasks.length)) {
            upload(ref, remote, here);
          } else if (remote !== null && (here === base || (base === null && !tasks.length))) {
            // Don't detach a notes or subtask editor while receiving changes.
            const editor = taskList.querySelector('textarea:focus, input:focus') ||
              document.querySelector('#link-dialog[open], #edit-dialog[open], #group-dialog[open]');
            if (editor) {
              status('Sync pending', 'Finish editing to receive cloud changes.');
              editor.addEventListener(editor.tagName === 'DIALOG' ? 'close' : 'blur', () => {
                if (current === version) timer = setTimeout(watch, 100);
              }, { once: true });
              return;
            }
            receive(remote);
          } else {
            status('Review sync', account.email + ': This device has ' + tasks.length +
              ' tasks. The cloud has ' + (remote ? JSON.parse(remote).length : 0) +
              '. The lists differ. Choose one to replace the other. Back up this device first if needed.');
            local.hidden = false;
            cloud.hidden = remote === null;
            cloud.onclick = () => {
              if (confirm('Replace this device’s tasks with the cloud list?')) {
                try { receive(remote || '[]'); watch(); } catch (error) { failed(error); }
              }
            };
            local.onclick = () => {
              if (confirm('Replace the cloud list on all devices with this list?')) upload(ref, remote, here);
            };
          }
        } catch (error) { failed(error); }
      }, error => { if (version === current) failed(error); });
    }

    function receive(list) {
      tasks = normalizeTasks(JSON.parse(list));
      undoStack = [];
      redoStack = [];
      updateTagFilter();
      renderTaskList();
      saveTasks({ recordHistory: false, remote: true });
      if (!storageMessage.hidden) throw Error('Local storage unavailable.');
      remember(list);
      status('Synced', 'Tasks synced with ' + account.email);
    }

    async function upload(ref, expected, list) {
      reset();
      const owner = account.uid;
      busy = out.disabled = true;
      status('Syncing…', 'Saving changes to ' + account.email);
      let error;
      try {
        const written = await dbApi.runTransaction(db, async tx => {
          if (read(await tx.get(ref)) !== expected || account?.uid !== owner) return false;
          tx.set(ref, { list });
          return true;
        });
        if (written && account?.uid === owner) remember(list);
      } catch (err) { error = err; }
      busy = out.disabled = false;
      if (!account) return;
      if (error && account.uid === owner) failed(error);
      else watch();
    }

    const google = el('google');
    const provider = new authApi.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    if (location.protocol === 'file:') {
      google.textContent = 'Open live dashboard';
      login.querySelector('p').textContent = 'Google sign-in requires the live dashboard. Use Backup & Share to transfer tasks from this local file first.';
      google.onclick = () => window.open('https://ds8542-art.github.io/Study-Dashboard/', '_blank', 'noopener');
    } else google.onclick = async () => {
      google.disabled = true;
      status('Signing in…', 'Choose your Google account in the sign-in window.');
      try {
        await authApi.signInWithPopup(auth, provider);
      } catch (error) {
        const messages = {
          'auth/popup-blocked': 'Allow pop-ups for this site, then try again.',
          'auth/popup-closed-by-user': 'Sign-in canceled. Tasks are still local.',
          'auth/unauthorized-domain': 'Add this site to Firebase Authentication’s authorized domains.',
          'auth/operation-not-allowed': 'Enable Google in Firebase Authentication.'
        };
        status('Sync', messages[error.code] || 'Google sign-in failed. Try again. ' + error.code);
      } finally { google.disabled = false; }
    };
    out.onclick = () => authApi.signOut(auth).catch(failed);
    retry.onclick = watch;
    authApi.onAuthStateChanged(auth, user => {
      reset();
      if (user?.uid !== account?.uid) synced = false;
      account = user;
      login.hidden = !!user;
      out.hidden = !user;
      if (user) watch();
      else status('Sync', 'Signed out. Tasks are saved on this device only.');
    }, failed);
    window.addEventListener('tasks-changed', () => {
      if (!account || busy) return;
      reset();
      status('Sync pending', 'Changes saved locally.');
      timer = setTimeout(watch, 600);
    });
    window.addEventListener('online', watch);
  } catch (error) {
    failed(error);
    retry.onclick = () => location.reload();
  }
})();
