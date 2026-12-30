import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/sidebar'] });

test('필수 여부 체크박스를 항목 이름으로 찾고 키보드로 선택할 수 있다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/required-fields');
  const field = page.getByRole('checkbox', { name: '분과 필수 여부' });
  await expect(field).not.toBeChecked();
  await field.focus();
  await page.keyboard.press('Space');
  await expect(field).toBeChecked();
  await page.setViewportSize({ width: 350, height: 800 });
  const target = page.locator('label').filter({ has: field });
  await expect(field).toHaveCSS('width', '22px');
  await expect(target).toHaveCSS('width', '44px');
  await expect(target).toHaveCSS('height', '44px');
  await target.click({ position: { x: 2, y: 2 } });
  await expect(field).not.toBeChecked();
});
