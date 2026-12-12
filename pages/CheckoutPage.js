class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.firstItemAddBtn = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
    this.checkoutBtn = page.locator('[data-test="checkout"]');
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueBtn = page.locator('[data-test="continue"]');
    this.finishBtn = page.locator('[data-test="finish"]');
    this.confirmationHeader = page.locator('.complete-header');
    this.errorMsg = page.locator('[data-test="error"]');
  }

  async addItemAndOpenCart() {
    await this.firstItemAddBtn.click();
    await this.cartLink.click();
  }

  async fillCustomerDetails(first, last, zip) {
    await this.checkoutBtn.click();
    await this.firstNameInput.fill(first);
    await this.lastNameInput.fill(last);
    await this.postalCodeInput.fill(zip);
    await this.continueBtn.click();
  }
}

module.exports = { CheckoutPage };
