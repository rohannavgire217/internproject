TaskFlow — Kanban Dashboard

A responsive, dark-mode Kanban Board built with vanilla HTML5, CSS3, and JavaScript. Designed and developed progressively across a 3-week course project—evolving from a static semantic layout into a stateful, persistent web application with live API integration and search filtering.

✨ Features

Three-Column Workflow: Organize tasks across To Do, In Progress, and Done with dynamic task counters.

Task Management:

Add new tasks with priority levels (Low, Medium, High).

Move tasks left and right between columns using action buttons.

Delete tasks with a confirmation prompt (confirm()).

Double-Click Inline Editing: Double-click any task title to edit it in place (Enter to save, Escape to cancel, empty-title guard included).

Persistent State (localStorage): Every change is automatically saved via JSON.stringify and restored on page load via JSON.parse (with a safe fallback to an empty array if storage is empty).

Public API Import: One-click Import sample tasks button fetches 5 sample todos from JSONPlaceholder, maps them into the app's task structure, and displays loading (Importing...) and friendly error states using async/await and try/catch.

Live Search Filtering: Filter visible cards by title in real time (case-insensitive) without mutating saved data.

Board Controls: Includes a Clear board button and a clean status message bar (aria-live="polite") for user feedback.

🛠️ Tech Stack

HTML5: Semantic structure and accessible form/button labels

CSS3: Custom properties (CSS variables), CSS Grid, Flexbox, responsive design (@media (max-width: 700px))

JavaScript (ES6+): Single-source-of-truth tasks array, DOM rendering via render(), event delegation, localStorage, and the Fetch API

📁 Project Structure

├── index.html   # Board layout, forms, toolbar, and status message area
├── style.css    # Dark-mode styling, priority badges, and responsive grid
├── script.js    # State management, render(), localStorage, API import & search
└── README.md    # Project documentation


🚀 Getting Started

Clone the repository:

git clone https://github.com/rohannavgire217/internproject.git
cd internproject


Open in your browser:

Open index.html directly, or

Use the Live Server extension in VS Code (recommended for DevTools testing).

Keep editor files out of Git (optional):
Add .vscode/ to a .gitignore file so local editor settings aren't tracked.

📅 Course Progress

Week 1: Built the static three-column semantic HTML layout, priority badges, and responsive CSS Grid design.

Week 2: Added JavaScript interactivity with a single tasks array, render() function, event delegation for moving/deleting tasks, and double-click inline editing.

Week 3: Integrated localStorage persistence, Import sample tasks via fetch + async/await with loading/error handling, and live search filtering.

✅ Quick Test Checklist

Empty localStorage: Clear Local Storage in DevTools (Application → Local Storage) and refresh — board renders 0 tasks with zero errors.

API Import & Persistence: Click Import sample tasks — 5 cards appear across To Do and Done and remain after refreshing (F5).

Offline Error Handling: Set DevTools Network throttling to Offline and click Import sample tasks — button shows Importing... and displays a friendly error message.

Live Search: Type in the search box to filter visible cards; clear it to show all tasks again without losing data.

Inline Edit Guard: Double-click a title, clear it or enter spaces, and press Enter — the original title is preserved.

📄 License

This project is open source and created for educational purposes.
