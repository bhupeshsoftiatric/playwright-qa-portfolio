import { test, expect } from '../../fixtures/test';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked out user sees a clear error', async ({ loginPage }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await expect(loginPage.error).toContainText('Sorry, this user has been locked out.');
  });

  test('invalid credentials are rejected', async ({ loginPage, page }) => {
    await loginPage.login(users.invalid.username, users.invalid.password);
    await expect(loginPage.error).toContainText('Username and password do not match');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  const requiredFields = [
    { case: 'empty username', username: '', password: 'secret_sauce', message: 'Username is required' },
    { case: 'empty password', username: 'standard_user', password: '', message: 'Password is required' },
  ];
  for (const data of requiredFields) {
    test(`validation: ${data.case}`, async ({ loginPage }) => {
      await loginPage.login(data.username, data.password);
      await expect(loginPage.error).toContainText(data.message);
    });
  }

  test('protected page redirects to login when not signed in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test('user can log out', async ({ loggedIn, loginPage }) => {
    await loggedIn.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
