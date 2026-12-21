# Connect Study Dashboard

1. Create a dedicated project in the [Firebase console](https://console.firebase.google.com/). Analytics is optional.
2. In Authentication → Sign-in method, enable Google and choose a support email. Under Authentication → Settings → Authorized domains, add ds8542-art.github.io.
3. Create the default Cloud Firestore database in production mode. In Rules, replace the rules with [firestore.rules](./firestore.rules) and publish. These rules isolate each account; do not use test mode. Anyone can register their own account, so monitor usage.
4. The dashboard is configured for study-dashboard-3593e. For a different project, register a Web app under Project settings → General → Your apps. Replace the Web config in [firebase-config.js](./docs/firebase-config.js), never using a private key. Bump the [cache release](./docs/sw.js) and publish the docs folder to GitHub Pages.
5. Back up each device using Backup & Share. On the device with your current tasks, open Sync → Sign in with Google. Wait for Synced. Sign in with the same Google account on the second trusted device.

The first list seeds an empty account. An empty new device downloads the cloud list. If both lists differ without a common baseline, or both changed independently, Review sync asks which whole list to keep. It does not merge. Notes, tags, order and subtasks travel with tasks; Drive shortcuts stay local. Keep the serialized list below 900,000 bytes.

Offline changes stay in browser storage. Reopen online to resume, or use Retry after an error. Sign-out stops sync but leaves the list on the device. Use one account per browser profile.

Verify by adding a test task on one device, checking it off on the other, then testing an offline edit and reconnect. A second account in a separate browser profile should not see the first account's tasks.
