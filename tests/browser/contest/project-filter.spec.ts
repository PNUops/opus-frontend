import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
import { mockTeams } from '../../../src/mocks/data/teams';

test.use({ mockModules: ['contest/project-filter'] });

test('R162 분과 선택과 전체 해제가 프로젝트 목록에 반영된다', async ({ page }) => {
  await page.goto('/contest/1', { waitUntil: 'domcontentloaded' });
  const select = page.getByRole('combobox', { name: '프로젝트 분과' });
  await select.click();
  await page.getByRole('option', { name: '개발' }).click();
  await expect(page.getByText(mockTeams[1].projectName, { exact: true })).toBeVisible();
  await expect(page.getByText(mockTeams[0].projectName, { exact: true })).toHaveCount(0);
  await select.click();
  await page.getByRole('option', { name: '전체 분과' }).click();
  await expect(page.getByText(mockTeams[0].projectName, { exact: true })).toBeVisible();
});

test('R163 프로젝트가 없는 대회의 빈 목록을 안내한다', async ({ page }) => {
  await page.goto('/contest/2', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('아직 등록된 프로젝트가 없어요.')).toBeVisible({ timeout: 45000 });
});

test('R168 GitHub 미리보기 실패 후에도 등록한 주소를 열 수 있다', async ({ page }) => {
  await page.goto('/contest/1/teams/view/1', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: /GitHub에서 보기/ })).toHaveAttribute(
    'href',
    'https://github.com/forink/platform',
    { timeout: 45000 },
  );
});

test('R372 프로젝트 제목 저장이 실패하면 수정 화면과 입력값을 유지한다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/contest/1/teams/edit/1', { waitUntil: 'domcontentloaded' });
  const title = page.getByPlaceholder('프로젝트 이름을 입력해주세요.');
  await expect(title).toHaveValue('외국인 정착 지원 플랫폼');
  await title.fill('수정 중인 제목');
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.request().method() === 'PATCH' && new URL(res.url()).pathname === '/api/teams/1' && res.status() === 500,
    ),
    page.getByRole('button', { name: '저장', exact: true }).click(),
  ]);
  await expect(page.getByText('프로젝트 수정에 실패했어요.')).toBeVisible();
  await expect(title).toHaveValue('수정 중인 제목');
});
