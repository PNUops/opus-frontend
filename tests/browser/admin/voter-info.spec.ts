import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
test.use({ mockModules: ['admin/sidebar', 'admin/voter-info'] });
test('R387·388 정보가 없는 투표자도 역할·입학연도별 인원 및 로그에 표시한다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/statistics', { waitUntil: 'domcontentloaded' });
  for (const [title, labels, counts] of [
    ['역할별 투표 인원', ['학생', '역할 정보 없음'], ['2명', '1명']],
    ['입학연도별 투표 인원', ['2023년', '입학연도 정보 없음'], ['1명', '2명']],
  ] as const) {
    const group = page.getByRole('region', { name: title });
    await expect(group.locator('dt')).toHaveText([...labels]);
    await expect(group.locator('dd')).toHaveText([...counts]);
  }
  await expect(page.getByText('이름 정보 없음')).toBeVisible();
  await expect(page.getByText('이메일 정보 없음')).toBeVisible();
});
