const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://' + 'jsonplaceholder' + '.typicode.com';


test.describe('FinGuard Backend API & SLA Validation Suite', () => {

  // TEST 1: Positive GET (Fetch existing account/user profile)
  test('API-01: Fetch valid account profile returns 200 OK and correct schema', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/users/1`);
    
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.id).toBe(1);
    expect(body).toHaveProperty('email');
  });

  // TEST 2: Positive POST (Simulate creating a new fund transfer record)
  test('API-02: Submit valid fund transfer payload returns 201 Created', async ({ request }) => {
    const transferPayload = {
      senderAccount: 'ACC1001',
      receiverAccount: 'ACC2002',
      amount: 2500,
      currency: 'INR'
    };

    const response = await request.post(`${BASE_URL}/posts`, {
      data: transferPayload
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.amount).toBe(2500);
    expect(body.currency).toBe('INR');
  });

  // TEST 3: Negative GET (Non-existent account ID)
  test('API-03: Querying non-existent account ID returns 404 Not Found', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/users/99999`);
    expect(response.status()).toBe(404);
  });

   // TEST 4: Negative Query Filter (Verify empty array returned for non-existent user posts)
  test('API-04: Filtering transactions by invalid userId returns 200 OK with empty array', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/posts?userId=99999`);
    expect(response.status()).toBe(200);

    const records = await response.json();
    expect(Array.isArray(records)).toBe(true);
    expect(records.length).toBe(0);
  });


  // TEST 5: Performance / SLA Check (Response time under 2000ms)
  test('API-05: Account balance endpoint responds within 2000ms SLA', async ({ request }) => {
    const startTime = Date.now();
    const response = await request.get(`${BASE_URL}/users/1`);
    const responseTime = Date.now() - startTime;

    expect(response.status()).toBe(200);
    expect(responseTime).toBeLessThan(2000);
  });

  // TEST 6: Data List Integrity (Verify ledger entries array is non-empty)
  test('API-06: Transaction history list returns non-empty array with valid IDs', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/posts?userId=1`);
    expect(response.status()).toBe(200);

    const records = await response.json();
    expect(Array.isArray(records)).toBe(true);
    expect(records.length).toBeGreaterThan(0);
    expect(records[0]).toHaveProperty('id');
  });

});




// {
//   "name": "project_1",
//   "version": "1.0.0",
//   "description": "",
//   "main": "index.js",
//   "scripts": {
//     "test": "echo \"Error: no test specified\" && exit 1"
//   },
//   "keywords": [],
//   "author": "",
//   "license": "ISC",
//   "type": "commonjs"
// }