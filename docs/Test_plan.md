# FinGuard QA & PMO Test Plan

## 1. Objective
Validate login security, cross-browser compatibility, and transaction data accuracy prior to release.

## 2. Test Scope
- **UI Functional & Security Testing (Playwright):** Valid login, locked-out user security block, empty input boundary validation across Chromium, Firefox, and WebKit.
- **Data Integrity Audit (Node.js):** Detection of negative amounts, null customer names, and duplicate transaction IDs.

## 3. Release Entry & Exit Criteria
- **Exit Criteria (GO Decision):** 100% UI test pass rate and 0 critical data anomalies.
