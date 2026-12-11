import { test, expect } from '../fixtures/test';
import { expectMswReady } from '../support/ready';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters'] });

test('계정 상태·역할을 유지하며 검색어를 적용하고 지울 수 있다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/accounts');
  await expectMswReady(page);
  await page.getByRole('combobox', { name: '계정 상태 전체' }).click();
  await page.getByRole('option', { name: '활성', exact: true }).click();
  await page.getByRole('combobox', { name: 'OPUS 역할 전체' }).click();
  await page.getByRole('option', { name: '학생', exact: true }).click();
  const waitForList = (keyword: string) =>
    page.waitForResponse((response) => {
      const { pathname, searchParams } = new URL(response.url());
      return (
        pathname === '/api/admin/members' &&
        response.ok() &&
        searchParams.get('keyword') === keyword &&
        searchParams.get('status') === 'ACTIVE' &&
        searchParams.get('roleType') === 'ROLE_학생' &&
        searchParams.get('page') === '0'
      );
    });
  const search = page.getByRole('searchbox');
  await Promise.all([waitForList('Alice'), search.fill('Alice')]);
  await expect(page.getByRole('cell', { name: 'Alice', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Bob', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '검색어 지우기' }).click();
  await expect(page.getByRole('cell', { name: 'Bob', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: '활성', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: '학생', exact: true })).toBeVisible();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
});
