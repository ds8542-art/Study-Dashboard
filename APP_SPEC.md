# Study Dashboard

## Purpose

Help students organize assignments and study tasks in a simple to-do list.

## Interface

- Use basic HTML elements for the task form, list, and controls.
- Use minimal CSS for a clear, readable layout and visible task status.

## Core behavior

- Add a task by entering a description and submitting it. Ignore empty or whitespace-only descriptions.
- Display the current tasks and whether each is complete.
- Mark a task complete or incomplete.
- Remove a task from the list.
- Show a brief empty-state message when there are no tasks.

## Data and scope

Tasks exist only in memory while the page is open. Refreshing or closing the page clears the list.

There are no user accounts, database, or persistent storage. Saving tasks permanently and other advanced features are outside today's scope.

## Acceptance criteria

- On opening the dashboard with no tasks, an empty-state message is visible.
- Entering a nonempty description and submitting it adds a task with that description, initially marked incomplete, and hides the empty-state message.
- Submitting an empty or whitespace-only description does not add a task.
- Marking an incomplete task complete visibly changes its status; marking it incomplete again restores its incomplete status.
- Removing a task removes only that task. Removing the last task shows the empty-state message again.
- Refreshing the page after adding tasks clears the list and shows the empty-state message. Closing and reopening the page also starts with an empty list.
