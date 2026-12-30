import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
import { test, expect } from '../fixtures/test';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters', 'admin/account-list-failure'] });

test('목록 조회 실패 시 회원 요약과 필터를 유지하고 다시 시도하면 계정 목록을 표시한다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/accounts');

  const error = page.getByRole('alert').filter({ hasText: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  await expect(error).toBeVisible();
  await expect(page.getByRole('region', { name: '전체 회원 요약' }).getByText('활성 회원')).toBeVisible();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.getByRole('combobox', { name: '계정 상태 전체' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'OPUS 역할 전체' })).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);

  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByRole('cell', { name: 'Alice', exact: true })).toBeVisible();
  await expect(error).toHaveCount(0);
});
