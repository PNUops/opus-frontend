import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
test.use({ mockModules: ['admin/sidebar', 'admin/voter-info'] });
test('R387·388 역할이 없는 투표자를 탈퇴한 회원으로 집계하고 로그의 누락 정보를 표시한다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/statistics', { waitUntil: 'domcontentloaded' });
  const group = page.getByRole('region', { name: '역할별 투표 인원' });
  await expect(group.locator('dt')).toHaveText(['학생', '탈퇴한 회원']);
  await expect(group.locator('dd')).toHaveText(['2명', '1명']);
  await expect(page.getByRole('region', { name: '입학연도별 투표 인원' })).toHaveCount(0);
  await expect(page.getByText('이름 정보 없음')).toBeVisible();
  await expect(page.getByText('이메일 정보 없음')).toBeVisible();
});
