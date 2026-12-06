import { test, expect } from '../../fixtures/test';

test.describe('Inventory sorting', () => {
  test('sort by name A to Z', async ({ loggedIn }) => {
    await loggedIn.sortBy('az');
    const names = await loggedIn.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('sort by name Z to A', async ({ loggedIn }) => {
    await loggedIn.sortBy('za');
    const names = await loggedIn.names();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test('sort by price low to high @smoke', async ({ loggedIn }) => {
    await loggedIn.sortBy('lohi');
    const prices = await loggedIn.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by price high to low', async ({ loggedIn }) => {
    await loggedIn.sortBy('hilo');
    const prices = await loggedIn.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('every product shows a name, price and image', async ({ loggedIn, page }) => {
    const count = await loggedIn.items.count();
    for (let i = 0; i < count; i++) {
      const item = loggedIn.items.nth(i);
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
    }
    // Visual-quality check: no product image should fail to load.
    const broken = await page.locator('img.inventory_item_img').evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((img) => img.complete && img.naturalWidth === 0).length,
    );
    expect(broken, 'broken product images').toBe(0);
  });
});
