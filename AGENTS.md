# Repository Guidelines

## Project Structure & Module Organization

This repository contains a Node.js and Express billing application. `server.js` configures the app and mounts the API routes in `routes/` (`products.js`, `orders.js`, `customers.js`, and `reports.js`). Business logic and persistence helpers live in `lib/`; `public/` contains the browser UI (`index.html`, `css/`, and `js/`). Runtime JSON data is stored in `data/db.json`; architecture documentation is in `docs/`. There is currently no dedicated test directory.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; use it to launch the local app.
- `npm test` currently exits with “no test specified.” Do not treat it as a passing test suite; add and document real tests when introducing a test framework.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require` and `module.exports`). JavaScript files use two-space indentation, semicolons, and single-quoted strings. Match nearby code when extending the older codebase: route modules are named for their resources, and helper modules under `lib/` use short, lowercase names such as `pricing.js` and `inventory.js`. Keep HTTP handling in `routes/` and reusable business logic in `lib/`.

## Testing Guidelines

No testing framework, test files, or coverage threshold is configured. For changes, manually exercise the relevant app flow with `npm start` and verify affected API or UI behavior. If adding automated tests, choose a framework, add a working `npm test` script, and place tests in a clearly named `test/` or `tests/` directory.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so existing commit conventions cannot be confirmed. Use concise imperative commit subjects (for example, `Fix order total calculation`). Pull requests should explain the user-visible change, list verification performed, link related issues when applicable, and include screenshots for UI changes.

## Security & Configuration Tips

Review `config.js` for local settings before running the server. Keep secrets out of source control, and avoid committing temporary or backup data files; `.gitignore` already excludes `data/*.tmp.json` and `*.bak`.
