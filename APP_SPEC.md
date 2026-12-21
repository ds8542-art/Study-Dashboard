# Study Dashboard

## Purpose

Help students organize assignments and study tasks in a simple to-do list.

## Interface

- Use basic HTML elements for the task form, list, and controls.
- Use minimal CSS for a clear, readable layout and visible task status.

## Core behavior

- Add a task by entering a description and submitting it. Ignore empty or whitespace-only descriptions.
- Display the current tasks and whether each is complete via clicking box that displays a checkmark.
-When box is clicked, that respective task gets a new color.
- Use Segoe UI with a sans-serif fallback consistently throughout the dashboard.
-number each task 1 through (how many number of tasks there are)
- Mark a task complete or incomplete.
- Remove a task from the list.
- In Details, make HTTP and HTTPS links clickable. Use Insert link or Ctrl+K (⌘K on Mac) to link selected text. Allow editing the name or address and deleting individual links.
- Keep named links in plain-text notes as [label](URL) so they survive reloads, exports and imports without changing the task format.
- Show a brief empty-state message when there are no tasks.
- Show a progress counter with the number of completed tasks out of the total.

## Data and scope

Tasks are saved in the browser's localStorage as a JSON task list. Each task includes its description and completion state. Adding, completing, uncompleting, or removing a task updates the saved list. Refreshing or reopening the page restores the saved tasks.

There are no user accounts or database. Saved tasks are local to the browser and are not synced between devices. If storage is unavailable or saved data is invalid, show a brief message and keep the task controls usable.

## Installation and offline use

Open [Study Dashboard](https://ds8542-art.github.io/Study-Dashboard/) online first. Use **Install app** when offered in Chrome or Edge, or **Share → Add to Home Screen** in Safari on iPhone or iPad. The dashboard also works in a browser tab.

Tasks are local by default. See [Firebase setup](./FIREBASE.md) for optional account sync. To move tasks from the original file or another device, use **Backup & Share → Copy seed** there, then paste it in **Backup & Share → Import seed** in the new app. Import replaces the destination list. Keep a private copy before clearing browser data.

The service worker caches the dashboard and icons after the first successful online load. Opening the HTML file directly still works, but installation and service worker updates require HTTPS or localhost.

For releases, increment `release` in [sw.js](docs/sw.js) whenever a cached file changes. Add new offline dependencies to its file list. GitHub Pages publishes [docs](docs/) from `main`. The app checks for updates on launch, on reconnect, when returning to the tab and hourly while visible. Choose **Update now** to reload, or **Later** to keep working.

## Acceptance criteria

- On opening the dashboard with no tasks, an empty-state message is visible.
- Entering a nonempty description and submitting it adds a task with that description, initially marked incomplete, and hides the empty-state message.
- Submitting an empty or whitespace-only description does not add a task.
- Marking an incomplete task complete visibly changes its status; marking it incomplete again restores its incomplete status.
- Removing a task removes only that task. Removing the last task shows the empty-state message again.
- Refreshing or reopening the page restores task descriptions, completion states, and order.
- Removing the last task saves an empty list; refreshing or reopening the page shows the empty-state message.
- The progress counter updates after adding, completing, uncompleting, removing, or restoring tasks. With no tasks, it shows "0 of 0 tasks complete".
