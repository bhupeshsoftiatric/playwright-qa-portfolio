# Playwright QA Automation Framework

![Playwright Tests](../../actions/workflows/playwright.yml/badge.svg)

End-to-end **UI and API** test automation built with **Playwright + TypeScript**, using the
Page Object Model, custom fixtures, data-driven tests and CI on GitHub Actions.

It demonstrates how I set up automation for a product team: fast feedback on every pull
request, readable tests that non-QA engineers can maintain, and evidence (traces, screenshots,
videos, HTML and JUnit reports) attached to every failure.

| | |
|---|---|
| **UI target** | [Sauce Demo](https://www.saucedemo.com) (public e-commerce practice app) |
| **API target** | [Restful Booker](https://restful-booker.herokuapp.com) (public REST practice API) |
| **Stack** | Playwright Test, TypeScript, GitHub Actions |
| **Browsers** | Chromium, Firefox, mobile emulation (Pixel 7) |
| **Tests** | 54 test runs across 5 suites |

## What is covered

**UI (Page Object Model)**
- **Login:** happy path, locked-out user, invalid credentials, required-field validation,
  protected-route redirect, logout
- **Inventory:** all four sort orders verified against the real data, product data integrity,
  broken-image detection
- **Cart:** add/remove with badge updates, cart contents, persistence after reload
- **Checkout:** full purchase flow, **order-total maths check** (item total + tax = total),
  validation for every required field

**API**
- Auth token (valid and invalid credentials)
- Full **CRUD lifecycle**: create, read, full update, partial update, delete, verify 404
- Authorisation (delete without token → 403), query filtering, unknown-ID handling
- A simple response-time budget check

## Framework design

```
├── pages/            Page objects (BasePage → Login, Inventory, Cart, Checkout)
├── fixtures/         Custom fixtures: page objects injected into tests, plus a `loggedIn` fixture
├── utils/            Typed API client (BookingApi)
├── test-data/        Test data and builders (unique data per run, no shared state)
├── tests/ui/         UI specs
├── tests/api/        API specs
└── .github/workflows CI pipeline
```

Key decisions:
- **Stable locators:** `data-test` attributes via `getByTestId` and role-based locators, with no brittle CSS or XPath.
- **Fixtures over hooks:** a `loggedIn` fixture gives every test a clean, authenticated session,
  keeping tests independent and parallel-safe.
- **Data builders:** API tests create their own data and clean it up, so runs never collide.
- **Tags:** `@smoke` marks the critical path; the mobile project runs only smoke tests.
- **Failure evidence:** trace on first retry, screenshot and video on failure, HTML and JUnit reports.
- **CI:** runs on every push and pull request, plus a weekday schedule to catch flakiness and
  upstream changes early. Type-checking runs before any test.

## Run it locally

```bash
npm install
npx playwright install --with-deps chromium firefox

npm test              # everything
npm run test:smoke    # critical path only
npm run test:api      # API suite
npm run test:ui       # desktop UI suites
npm run report        # open the HTML report
```

Targets can be switched with environment variables, e.g. `UI_BASE_URL=https://staging.example.com npm run test:ui`.

## About me

**Bhupesh Bansal**, QA Engineer with 10+ years in manual, automation, API and performance testing
(Playwright, Selenium/Java, RestAssured, Postman, JMeter).

[LinkedIn](https://www.linkedin.com/in/bhupesh-bansal-267b73124) · bhupeshbansal2801@gmail.com
