const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('FinGuard Authentication & Security Tests', () => {

  test('Positive: Valid user logs in and reaches inventory dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.openWebsite();
    await loginPage.login('standard_user', 'secret_sauce');

     await expect(page.locator('.title')).toHaveText('Products');
  });

  test('Negative: Locked-out user triggers security block message', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.openWebsite();
    await loginPage.login('locked_out_user', 'secret_sauce');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out');
  });

  test('Boundary: Empty credentials trigger required field alert', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.openWebsite();
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toContainText('Username is required');
  });

});
