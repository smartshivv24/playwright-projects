# Playwright + JavaScript QA Automation Portfolio

[![Playwright tests](https://github.com/smartshivv24/playwright-projects/actions/workflows/playwright.yml/badge.svg)](https://github.com/smartshivv24/playwright-projects/actions/workflows/playwright.yml)

A hands-on practice project demonstrating reusable Playwright automation patterns through a small, self-contained e-commerce demo. It is a portfolio learning example, not an employer or client application.

## What this demonstrates

- Page Object Model (POM): reusable locators and user actions, with assertions kept in tests.
- UI regression: catalog filtering, cart quantity/total, successful checkout, and negative cases.
- REST API checks using Playwright's `request` fixture (status codes, JSON contracts and validation).
- Network interception: simulate HTTP 503 to validate error handling without depending on unreliable external services.
- Web-first assertions, isolated browser contexts, deterministic test data, and parallel execution locally.
- HTML and JUnit reporting, failure screenshots, traces, and videos; GitHub Actions workflow.

## Quick start

Prerequisites: Git, Node.js 20+ (Node 22 in CI), and npm. No accounts, API keys, database, or live payments are needed. The tests and configuration use plain JavaScript with ES modules (`import`/`export`); no TypeScript setup is required.

```bash
git clone https://github.com/smartshivv24/playwright-projects.git
cd playwright-projects
npm install
npx playwright install chromium
npm test
```

On Linux CI machines, use `npx playwright install --with-deps chromium` to install OS dependencies as well. The Playwright config starts the local demo at http://127.0.0.1:4173 automatically before tests.

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run test:ui` | Chromium UI tests only |
| `npm run test:api` | API tests only (no browser needed) |
| `npm run test:headed` | Run UI tests in a visible browser |
| `npm run test:debug` | Interactive Playwright UI mode |
| `npm run check:syntax` | Check JavaScript syntax |
| `npm run test:report` | Open the last HTML report |
| `npm start` | Preview the demo app manually |

VS Code: open the cloned folder, install the official Playwright Test extension, and use the Testing sidebar to run or debug individual cases.

## Project structure

```
playwright-projects/
├── .github/workflows/playwright.yml  # CI pipeline
├── demo/
│   ├── server.mjs                   # Local HTTP server and mock order API
│   ├── index.html                   # Practice storefront
│   ├── app.js                       # Store UI behavior
│   └── styles.css
├── pages/shop.page.js               # Page object
├── tests/
│   ├── shop.ui.spec.js               # 7 UI scenarios
│   └── orders.api.spec.js            # 5 API scenarios
├── playwright.config.js            # Projects, web server and reports
└── package.json
```

## Test coverage

| Layer | Scenarios |
| --- | --- |
| UI | Catalog and search, empty search, multiple cart items and quantity, cart total/removal, checkout success, invalid email, empty cart, mocked catalog outage, mocked checkout outage |
| API | Catalog response and price contract, product not found, order total and confirmation, invalid quantity, malformed JSON |

## Design decisions

The demo app exposes a fixed catalog and a stateless order endpoint. Every browser test receives an isolated context; API tests do not mutate shared state. Prices are calculated in integer cents, so tests can assert exact totals. The demo never collects real information or places a real order.

Use role- and label-based locators where practical. Test IDs identify computed values. Playwright assertions poll for the expected UI condition, so tests avoid hard-coded waits. This repo separates UI and API projects so that fast API checks can run independently. One worker in CI reduces resource-related flakiness, and a single retry retains diagnostic evidence rather than hiding failures.

The suite is intentionally scoped to Chromium and a local demo; adding Firefox/WebKit, authenticated flows, real staging integration, accessibility and performance checks would be useful follow-on work.

## Reporting and CI

The GitHub Actions workflow runs on pushes and pull requests to main and supports manual dispatch. It installs dependencies and Chromium, checks JavaScript syntax, runs the tests, and uploads `playwright-results` containing the HTML report and JUnit XML plus retained failure artifacts. Check the [Actions tab](https://github.com/smartshivv24/playwright-projects/actions) for actual run status.

Locally, use `npm run test:report` to inspect results. For a failed test with a saved trace, use Trace Viewer from the HTML report or run `npx playwright show-trace path/to/trace.zip`.

## Learning references

- [Playwright test configuration](https://playwright.dev/docs/test-configuration)
- [Page object models](https://playwright.dev/docs/pom)
- [API testing](https://playwright.dev/docs/api-testing)
- [GitHub Actions CI](https://playwright.dev/docs/ci-intro)
