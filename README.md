# FinGuard QA Release Gate

![CI](https://github.com/YOUR-USERNAME/finguard-qa-release-gate/actions/workflows/ci.yml/badge.svg)

**UI/API Automation, Data Audit & GO/NO-GO Release Governance**

FinGuard is an end-to-end QA framework that automates UI and API tests with Playwright (JavaScript), audits transaction data integrity, and drives a severity-weighted GO/NO-GO release decision. It runs against SauceDemo and JSONPlaceholder and includes a Test Plan, Requirements Traceability Matrix, Defect Log, and GitHub Actions CI.

> **Note on sample data:** By default, `audit/dataAudit.js` runs against a seeded defect batch (an intentional duplicate ID, a negative amount, and a missing field) to show the gate blocking a faulty release (NO-GO). Passing `--clean` runs a validated batch to show release approval (GO). The default batch has 6 records and the clean batch has 4.

## Release Gate Outcomes

**1. NO-GO: default seeded defect batch**

![NO-GO scorecard](docs/images/scorecard-nogo.png)

**2. GO: clean batch (`--clean`)**

![GO scorecard](docs/images/scorecard-go.png)

## Systems Under Test (public practice targets)

- **UI functional and checkout workflows:** [SauceDemo](https://www.saucedemo.com/)
- **REST API and SLA validation:** [JSONPlaceholder](https://jsonplaceholder.typicode.com/)

## Governance and QA Documentation

- [QA Test Plan](docs/Test_Plan.md): objectives, scope, and release entry/exit criteria.
- [Requirements Traceability Matrix and Defect Log](docs/RTM_and_Defects.md): maps 5 business requirements (REQ-01 to REQ-05) to all 14 automated tests and data checks, plus defects I reproduced on SauceDemo (`problem_user`) and JSONPlaceholder.

## Architecture (14 automated tests + data audit)

| Module | Files | What it does |
|---|---|---|
| UI automation (8 tests) | `pages/`, `tests/auth.spec.js`, `tests/checkout.spec.js` | Page Object Model (`LoginPage.js`, `CheckoutPage.js`). 3 authentication scenarios and 5 cart, checkout, and boundary scenarios. |
| API and SLA validation (6 tests) | `tests/api.spec.js` | Playwright `request` fixture. Checks status codes (200, 201, 404), JSON response schema, empty query filter handling, and response time under 2000 ms. |
| Transaction data auditor | `audit/dataAudit.js` | `.filter()` rules and `Set`-based uniqueness checks (O(1) lookups). Separates critical ledger errors (duplicate IDs, negative amounts) from non-critical metadata gaps. Writes `audit_results.json`. |
| PMO release gate | `pmo/releaseGate.js` | Reads `playwright-results.json` and `audit_results.json`, applies severity thresholds, and writes `PMO_Release_Scorecard.txt`. |

**Browser strategy:** Chromium, Firefox, and WebKit are configured in `playwright.config.js` for local runs (`npx playwright test`). CI runs `--project=chromium` for fast feedback.

## Release Gate Thresholds

The gate blocks a release when a defect count exceeds its limit (`count > limit`).

| Severity | Limit | Examples | Outcome |
|---|---|---|---|
| P1 Critical | 0 | Any UI/API test failure, duplicate transaction ID, negative transfer amount | Any P1 means **NO-GO**. These break core journeys or corrupt financial totals. |
| P2 Minor | 1 | Missing optional customer metadata | Exactly 1 means **CONDITIONAL GO**. More than 1 means **NO-GO**. Metadata can be enriched later without financial risk. |

On a real client engagement, severity weights and thresholds would be agreed with business stakeholders.

## Continuous Integration

`.github/workflows/ci.yml` runs on every push to `main` and on pull requests. It installs dependencies, runs the 14 UI and API tests on Chromium, runs the data audit (clean batch) and the release gate, and uploads the Playwright HTML report as a build artifact.

## How to Run Locally

```bash
# 1. Install dependencies and the Chromium browser
npm install
npx playwright install chromium

# 2. Run all 14 UI and API tests (8 UI + 6 API)
npx playwright test tests/auth.spec.js tests/checkout.spec.js tests/api.spec.js --project=chromium

# 3. Seeded defect batch -> NO-GO
node audit/dataAudit.js
node pmo/releaseGate.js

# 4. Clean batch -> GO
node audit/dataAudit.js --clean
node pmo/releaseGate.js
```

## Limitations and Real-Engagement Roadmap

This project targets public practice endpoints and an in-memory batch. On a real client engagement I would extend it with:

1. **Database-level reconciliation:** replace the in-memory batch with SQL validation queries (`GROUP BY` / `LEFT JOIN`) against staging PostgreSQL/Oracle tables and CSV/ETL feeds.
2. **Stateful API and auth testing:** validate authenticated endpoints (JWT/OAuth) and persistent writes instead of stateless mock responses.
3. **Richer reporting:** publish trace viewer output and Allure reports from CI, and run scheduled regression builds.

## Tech Stack

JavaScript, Node.js, Playwright, GitHub Actions