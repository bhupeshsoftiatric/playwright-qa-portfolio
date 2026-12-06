import { test, expect } from '../../fixtures/test';

const backpack = 'Sauce Labs Backpack';
const bikeLight = 'Sauce Labs Bike Light';

test.describe('Cart', () => {
  test('adding items updates the cart badge @smoke', async ({ loggedIn }) => {
    await loggedIn.addToCart(backpack);
    await expect(loggedIn.cartBadge).toHaveText('1');
    await loggedIn.addToCart(bikeLight);
    await expect(loggedIn.cartBadge).toHaveText('2');
  });

  test('removing an item updates the badge', async ({ loggedIn }) => {
    await loggedIn.addToCart(backpack);
    await loggedIn.addToCart(bikeLight);
    await loggedIn.removeFromCart(backpack);
    await expect(loggedIn.cartBadge).toHaveText('1');
  });

  test('cart lists exactly the added items', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(backpack);
    await loggedIn.addToCart(bikeLight);
    await loggedIn.openCart();
    expect((await cartPage.itemNames()).sort()).toEqual([backpack, bikeLight].sort());
  });

  test('cart persists after page reload', async ({ loggedIn, page }) => {
    await loggedIn.addToCart(backpack);
    await page.reload();
    await expect(loggedIn.cartBadge).toHaveText('1');
  });
});
