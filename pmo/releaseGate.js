const fs = require('fs');

// 1. Read the Data Audit file
const auditData = JSON.parse(fs.readFileSync('audit_results.json', 'utf-8'));

// 2. Read real Playwright JSON results (8 UI + 6 API = 14 tests)
let uiPassed = 0, uiFailed = 0, apiPassed = 0, apiFailed = 0;

if (fs.existsSync('playwright-results.json')) {
  const pwReport = JSON.parse(fs.readFileSync('playwright-results.json', 'utf-8'));
  
  pwReport.suites.forEach(fileSuite => {
    const isApiSuite = fileSuite.file.includes('api.spec.js');
    
    fileSuite.suites.forEach(group => {
      group.specs.forEach(spec => {
        const passed = spec.ok;
        if (isApiSuite) {
          passed ? apiPassed++ : apiFailed++;
        } else {
          passed ? uiPassed++ : uiFailed++;
        }
      });
    });
  });
}

// 3. Split P1 Blockers (Test Failures vs. Data Blockers) & P2 Warnings
const testFailures = uiFailed + apiFailed;
const dataBlockers = auditData.duplicatesCount + auditData.badAmountsCount;
const p1Blockers = testFailures + dataBlockers;

const p2Warnings = auditData.missingNamesCount;
const maxAllowedP2 = 1; // Blocks only when count EXCEEDS limit (> 1)

let decision = '';
if (p1Blockers > 0) {
  decision = `NO-GO - BLOCKED (${p1Blockers} P1 Critical Blocker(s) Detected)`;
} else if (p2Warnings > maxAllowedP2) {
  decision = `NO-GO - BLOCKED (${p2Warnings} P2 Warnings Exceed Limit of ${maxAllowedP2})`;
} else if (p2Warnings > 0) {
  decision = `CONDITIONAL GO - APPROVED (${p2Warnings} P2 Warning Within Limit of ${maxAllowedP2})`;
} else {
  decision = 'GO - APPROVED FOR PRODUCTION RELEASE';
}

// 4. Generate Executive PMO Scorecard
const scorecard = `
===========================================================================
   FINGUARD PMO RELEASE READINESS SCORECARD (${auditData.batchMode})
===========================================================================
1. UI Functional Tests (Playwright) : ${uiPassed} Passed / ${uiFailed} Failed
2. API & SLA Tests (Playwright)     : ${apiPassed} Passed / ${apiFailed} Failed
3. Transaction Records Audited      : ${auditData.totalRecords}
4. Severity Breakdown:
   - P1 Critical Blockers : ${p1Blockers} [${testFailures} test failures + ${dataBlockers} data blockers] (Limit: 0)
   - P2 Minor Warnings    : ${p2Warnings} [missing metadata fields] (Limit: ${maxAllowedP2})
---------------------------------------------------------------------------
FINAL PMO RELEASE GATE STATUS       : ${decision}
===========================================================================
`;

console.log(scorecard);
fs.writeFileSync('PMO_Release_Scorecard.txt', scorecard.trim());
