# Toolshop Playwright + TypeScript Automation Suite

[![Playwright Tests](https://github.com/Danishh07/toolshop-playwright-ts/actions/workflows/playwright.yml/badge.svg)](https://github.com/Danishh07/toolshop-playwright-ts/actions/workflows/playwright.yml)

A clean, production-style **Hybrid UI & API test automation suite** built with **Playwright** and **TypeScript** targeting the third-party [Toolshop](https://practicesoftwaretesting.com) demo e-commerce application (API: `https://api.practicesoftwaretesting.com`).

Designed for fast feedback, maintainable architecture, and reliable CI execution—combining strict TypeScript typing, resilient `data-test` / role-based Page Objects, API-assisted authentication, tag-based suite filtering, and automated GitHub Actions reporting.

## Key Highlights

- **TypeScript Page Object Model (POM):** Strictly typed page classes (`HomePage`, `ProductPage`, `LoginPage`, `CartPage`) isolating locators and user flows from test assertions.
- **Hybrid API-Assisted Login:** Uses Playwright's `APIRequestContext` (`utils/authApi.ts`) to authenticate via `POST /users/login` (with an automatic `POST /users/register` fallback) and injects the JWT into `localStorage['auth-token']` via `context.addInitScript` so checkout tests skip redundant UI login steps.
- **Tag-Based Test Execution:** `@smoke` and `@regression` tags with Windows-safe npm scripts for targeted local and CI runs.
- **Strict Type-Check Gate in CI:** GitHub Actions runs `npx tsc --noEmit` (`strict: true`) before installing browsers and executing tests, catching type regressions early.
- **Resilient Failure Artifacts:** Retries on CI (`retries: 1`), `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, and HTML report artifacts retained for 14 days.

## Test Coverage

| Area | Spec File | Scenarios Covered | Tags | Count |
| :--- | :--- | :--- | :--- | :---: |
| **Catalog UI** | `tests/ui/catalog.spec.ts` | Homepage product cards, keyword search (`Pliers`), product detail page verification, category filtering (`Hammer`), empty search results state | `@smoke`, `@regression` | 5 |
| **Auth UI** | `tests/ui/auth.spec.ts` | Valid customer login redirecting to `/account`, invalid credentials error message | `@smoke`, `@regression` | 2 |
| **Auth API** | `tests/api/auth.api.spec.ts` | `POST /users/login` valid (`200` + JWT `access_token`), invalid password (`401`) | `@smoke`, `@regression` | 2 |
| **Products API** | `tests/api/products.api.spec.ts` | `GET /products` (`200`, non-empty list with valid `id`, `name`, `price`), invalid product ID (`404`) | `@smoke`, `@regression` | 2 |
| **Cart & Hybrid Checkout E2E** | `tests/ui/checkout.spec.ts` | Add product & verify cart item/quantity/total, hybrid API-auth + multi-step UI Cash on Delivery checkout confirmation | `@smoke`, `@regression` | 2 |
| **Total** | **5 spec files** | **7 `@smoke` · 13 `@regression` · 4 API** | — | **13** |

> **CI Note:** The `/account` UI redirect test in `tests/ui/auth.spec.ts` runs locally (`13/13`) and is skipped on CI (`12 passed, 1 skipped`) because the third-party Toolshop demo triggers Cloudflare bot verification on GitHub Actions datacenter IPs. Authentication remains verified on CI via `tests/api/auth.api.spec.ts` and the hybrid API-authenticated checkout in `tests/ui/checkout.spec.ts`.

## Project Structure

```text
toolshop-playwright-ts/
├── .github/
│   └── workflows/
│       └── playwright.yml          # CI workflow (type-check, Chromium, tests, artifact upload)
├── docs/
│   └── images/
│       └── playwright-report.png   # Sample HTML report screenshot
├── pages/
│   ├── CartPage.ts                 # Cart summary, billing address, & COD checkout flow
│   ├── HomePage.ts                 # Catalog grid, search, & category filters
│   ├── LoginPage.ts                # Auth form & account landing locators
│   └── ProductPage.ts              # Product detail page locators
├── tests/
│   ├── api/
│   │   ├── auth.api.spec.ts        # Auth REST API contract tests
│   │   └── products.api.spec.ts    # Products REST API contract tests
│   └── ui/
│       ├── auth.spec.ts            # Login UI tests
│       ├── catalog.spec.ts         # Catalog, search, & filtering tests
│       └── checkout.spec.ts        # Cart & hybrid API-auth checkout E2E tests
├── utils/
│   └── authApi.ts                  # APIRequestContext login/register JWT helper
├── .gitignore
├── package-lock.json
├── package.json
├── playwright.config.ts
├── README.md
└── tsconfig.json
```

## Getting Started & Run Commands

### Prerequisites

- **Node.js** 20+
- **npm** 10+

### Installation

```bash
npm install
npx playwright install chromium
```

### Verification & Test Commands

```bash
# Run strict TypeScript type check
npx tsc --noEmit

# Run smoke suite (7 tests)
npm run test:smoke

# Run full regression suite (13 tests)
npm run test:regression

# Run API tests only (4 tests)
npm run test:api

# Run all tests (UI, Hybrid E2E, & API)
npm test

# Open the generated HTML report
npm run report
```

### Environment Variables (Optional)

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `BASE_URL` | `https://practicesoftwaretesting.com` | Target UI base URL |
| `API_BASE_URL` | `https://api.practicesoftwaretesting.com` | Target REST API base URL |
| `TEST_CUSTOMER_EMAIL` | Demo customer email | Override login email for auth/checkout tests |
| `TEST_CUSTOMER_PASSWORD` | Demo customer password | Override login password for auth/checkout tests |

## Reports & Visual Proof

Every run generates both console (`list`) and HTML (`playwright-report/`, `open: 'never'`) reports. In GitHub Actions, the `playwright-report` folder is uploaded automatically on every run (`if: always()`) and retained for 14 days.

![Playwright HTML Report](docs/images/playwright-report.png)
