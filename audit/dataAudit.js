const fs = require('fs');

// Check if the user passed "--clean" in the terminal
const isCleanMode = process.argv.includes('--clean');

// 1. Clean batch vs. Seeded defect batch (intentional bugs to test the gate)
const cleanTransactions = [
  { txnId: 'TXN101', customer: 'Arun Kumar', amount: 5000 },
  { txnId: 'TXN102', customer: 'Priya Sharma', amount: 12500 },
  { txnId: 'TXN103', customer: 'Rahul Verma', amount: 4500 },
  { txnId: 'TXN104', customer: 'Sneha Nair', amount: 8900 }
];

const seededDefectTransactions = [
  { txnId: 'TXN101', customer: 'Arun Kumar', amount: 5000 },
  { txnId: 'TXN102', customer: 'Priya Sharma', amount: 12500 },
  { txnId: 'TXN102', customer: 'Priya Sharma', amount: 12500 }, // Seeded P1 Bug: Duplicate ID
  { txnId: 'TXN103', customer: 'Rahul Verma', amount: -450 },   // Seeded P1 Bug: Negative amount
  { txnId: 'TXN104', customer: '', amount: 3200 },             // Seeded P2 Warning: Missing name
  { txnId: 'TXN105', customer: 'Sneha Nair', amount: 8900 }
];

const transactions = isCleanMode ? cleanTransactions : seededDefectTransactions;

// 2. Audit rules
const badAmounts = transactions.filter(row => row.amount <= 0);
const missingNames = transactions.filter(row => !row.customer || row.customer.trim() === '');

const seenIds = new Set();
const duplicates = transactions.filter(row => {
  if (seenIds.has(row.txnId)) return true;
  seenIds.add(row.txnId);
  return false;
});

// 3. Save summary for PMO Release Gate
const auditSummary = {
  batchMode: isCleanMode ? 'CLEAN_BATCH' : 'SEEDED_DEFECT_BATCH',
  totalRecords: transactions.length,
  badAmountsCount: badAmounts.length,
  missingNamesCount: missingNames.length,
  duplicatesCount: duplicates.length,
  totalBugsFound: badAmounts.length + missingNames.length + duplicates.length
};

fs.writeFileSync('audit_results.json', JSON.stringify(auditSummary, null, 2));
console.log(`Audit Complete [${auditSummary.batchMode}] | Bugs Found:`, auditSummary.totalBugsFound);
