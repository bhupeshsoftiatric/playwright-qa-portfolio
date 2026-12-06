import { test, expect } from '../../fixtures/test';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { shopper } from '../../test-data/users';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('Sauce Labs Backpack');
    await loggedIn.addToCart('Sauce Labs Fleece Jacket');
    await loggedIn.openCart();
    await cartPage.checkoutButton.click();
  });

  test('end-to-end purchase completes @smoke', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(shopper);
    await checkoutPage.finishButton.click();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('order summary maths is correct (item total + tax = total)', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(shopper);
    const linePrices = (await checkoutPage.itemPrices.allInnerTexts()).map((p) => Number(p.replace('$', '')));
    const itemTotal = CheckoutPage.money(await checkoutPage.itemTotal.innerText());
    const tax = CheckoutPage.money(await checkoutPage.tax.innerText());
    const total = CheckoutPage.money(await checkoutPage.total.innerText());

    expect(itemTotal).toBeCloseTo(linePrices.reduce((a, b) => a + b, 0), 2);
    expect(total).toBeCloseTo(itemTotal + tax, 2);
  });

  const missing = [
    { field: 'first name', data: { ...shopper, firstName: '' }, message: 'First Name is required' },
    { field: 'last name', data: { ...shopper, lastName: '' }, message: 'Last Name is required' },
    { field: 'postal code', data: { ...shopper, postalCode: '' }, message: 'Postal Code is required' },
  ];
  for (const m of missing) {
    test(`validation: missing ${m.field}`, async ({ checkoutPage }) => {
      await checkoutPage.fillInformation(m.data);
      await expect(checkoutPage.error).toContainText(m.message);
    });
  }
});
