# Traceboard

Traceboard is an installable mobile web app for study and coding experiments. Start with This Week, search previous work in Notebook, and capture a new experiment with Log Session.

## Run the demo

From this folder, run `py -m http.server 8000 --bind 127.0.0.1` on Windows or `python3 -m http.server 8000 --bind 127.0.0.1` on macOS/Linux. Open http://localhost:8000. For phone installation, serve this folder from an HTTPS static host and open its URL on the phone. Use the browser’s install or Add to Home Screen option if offered. After a successful online load and cache installation, the app can open offline. All demo entries are fictional.

## Phase 2 reconciliation

The illustrated Phase 2 SDD described desktop Flask and SQLite. Phase 3 uses a mobile PWA with a service worker and browser local storage. The notebook, session editor, digest, and exports remain the core workflows. The phone app is packaged as web source. The optional Python command serves static files locally for a desktop demo. Journal data stays in the browser on the current device and origin. Clearing site data removes entries. CSV and Markdown exports can keep copies of each week.

