import { test, expect } from '../fixtures/test';
import { expectMswReady } from '../support/ready';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters'] });

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
});

test('계정 상태·역할을 유지하며 검색어를 적용하고 지울 수 있다', async ({ page }) => {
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

for (const width of [350, 1366]) {
  test(`${width}px에서 탈퇴와 역할 필터의 상호 배제 및 해제`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/admin/accounts');
    const combo = (name: string) => page.getByRole('combobox', { name, exact: true });
    const option = (name: string) => page.getByRole('option', { name, exact: true });
    const reset = page.getByRole('button', { name: '필터 초기화' });
    const search = page.getByRole('searchbox');
    await combo('계정 상태 전체').click();
    await option('탈퇴').click();
    await expect(combo('OPUS 역할 전체')).toBeDisabled();
    await expect(combo('OPUS 역할 전체')).toHaveAccessibleDescription('');
    const withdrawn = page.getByRole('row').filter({ has: page.getByRole('cell', { name: '탈퇴 회원', exact: true }) });
    for (const label of ['탈퇴로 비공개', '역할 없음', '기록 없음']) {
      await expect(withdrawn.getByRole('cell', { name: label, exact: true })).toBeVisible();
    }

    await reset.click();
    await expect(combo('계정 상태 전체')).toBeVisible();
    await combo('OPUS 역할 전체').click();
    await option('학생').click();
    await combo('계정 상태 전체').click();
    await expect(option('탈퇴')).toBeDisabled();
    await option('활성').click();
    await expect(combo('학생')).toBeEnabled();

    await search.fill('Alice');
    await reset.click();
    await expect(search).toHaveValue('');
    await expect(combo('OPUS 역할 전체')).toBeEnabled();
    await combo('계정 상태 전체').click();
    await option('탈퇴').click();
    await expect(combo('OPUS 역할 전체')).toBeDisabled();
  });
}
