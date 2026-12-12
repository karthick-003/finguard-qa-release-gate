const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { CheckoutPage } = require('../pages/CheckoutPage');

test.describe('FinGuard Transaction & Checkout Flow Tests', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.openWebsite();
    await loginPage.login('standard_user', 'secret_sauce');
  });

  test('TXN-01: Adding transaction item updates cart counter to 1', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.firstItemAddBtn.click();
    await expect(checkout.cartBadge).toHaveText('1');
  });

  test('TXN-02: Complete end-to-end payment and order confirmation', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.addItemAndOpenCart();
    await checkout.fillCustomerDetails('Karthick', 'R', '600001');
    await checkout.finishBtn.click();

    await expect(checkout.confirmationHeader).toHaveText('Thank you for your order!');
  });

  test('TXN-03: Negative - Missing postal code blocks transaction checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.addItemAndOpenCart();
    await checkout.fillCustomerDetails('Karthick', 'R', '');

    await expect(checkout.errorMsg).toContainText('Postal Code is required');
  });

  test('TXN-04: Negative - Missing first name blocks transaction checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.addItemAndOpenCart();
    await checkout.fillCustomerDetails('', 'R', '600001');

    await expect(checkout.errorMsg).toContainText('First Name is required');
  });

  test('TXN-05: Product catalog displays 6 available items after login', async ({ page }) => {
    const items = page.locator('.inventory_item');
    await expect(items).toHaveCount(6);
  });

});
