import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/sidebar'] });

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
});

for (const path of ['/admin', '/admin/accounts', '/admin/contest/create', '/admin/contest/1/projects']) {
  test(`관리자 경로 ${path}에서는 서비스 헤더와 개인 알림·프로필 조회를 제공하지 않는다`, async ({ page }) => {
    const personalRequests: string[] = [];
    page.on('request', (request) => {
      const pathname = new URL(request.url()).pathname;
      if (pathname === '/api/notifications' || pathname === '/api/members/me/images/profile') {
        personalRequests.push(pathname);
      }
    });

    await page.goto(path);

    await expect(page.getByRole('complementary', { name: '관리자 사이드 내비게이션' })).toBeVisible();
    await expect(page.getByRole('banner')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '프로필 메뉴 열기', exact: true })).toHaveCount(0);
    expect(personalRequests).toEqual([]);
  });
}

test('관리자 화면에서 서비스 홈으로 이동하면 공통 헤더와 프로필 메뉴를 표시한다', async ({ page }) => {
  await page.goto('/admin');
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await sidebar.getByRole('link', { name: '서비스 홈', exact: true }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('button', { name: '프로필 메뉴 열기', exact: true })).toBeVisible();
});

test('루트 메뉴에서 관리 영역으로 이동하고 현재 위치를 표시한다', async ({ page }) => {
  await page.goto('/admin');
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByText('임시 계정 설정', { exact: true })).toBeVisible();
  await expect(sidebar.getByText('준비 중', { exact: true })).toBeVisible();
  await sidebar.getByRole('link', { name: '대회 카테고리' }).click();
  await expect(page).toHaveURL(/\/admin#contest-categories$/);
  await expect(sidebar.getByRole('link', { name: '대회 카테고리' })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: '대회 카테고리' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '대회 목록', exact: true }).click();
  await expect(page.getByRole('heading', { name: '대회 목록', exact: true })).toBeInViewport();
  await sidebar.getByRole('link', { name: '전체 공지사항' }).click();
  await expect(page.getByRole('heading', { name: '전체 공지사항 목록' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '서비스 정보' }).click();
  await expect(page.getByRole('heading', { name: '서비스 관련 정보' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '대시보드', exact: true }).click();
  await expect(sidebar.getByRole('link', { name: '대시보드', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('모바일 메뉴는 닫을 때 포커스를 돌려준다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.click();
  await page.getByRole('button', { name: '관리자 메뉴 닫기' }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole('link', { name: '대회 목록', exact: true }).click();
  await expect(page).toHaveURL(/\/admin#contests$/);
  await expect(page.getByRole('dialog', { name: '관리자 메뉴' })).toBeHidden();
  await trigger.click();
  const sidebar = page.getByRole('dialog', { name: '관리자 메뉴' });
  await sidebar.getByRole('link', { name: '대회 목록', exact: true }).click();
  await expect(sidebar).toBeHidden();
});

test('브라우저 뒤로·앞으로 이동 시 모바일 메뉴와 활성 항목을 동기화한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.click();
  const sidebar = page.getByRole('dialog', { name: '관리자 메뉴' });
  await sidebar.getByRole('link', { name: '대회 카테고리' }).click();
  await expect(page).toHaveURL(/\/admin#contest-categories$/);
  await trigger.click();
  await page.goBack();
  await expect(sidebar).toBeHidden();
  await expect(page).toHaveURL(/\/admin$/);
  await trigger.click();
  await expect(sidebar.getByRole('link', { name: '대시보드', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.goForward();
  await expect(sidebar).toBeHidden();
  await expect(page).toHaveURL(/\/admin#contest-categories$/);
  await trigger.click();
  await expect(sidebar.getByRole('link', { name: '대회 카테고리' })).toHaveAttribute('aria-current', 'location');
});

test('화면 크기가 데스크톱으로 바뀌면 모바일 메뉴를 닫는다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: '관리자 메뉴' })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole('dialog', { name: '관리자 메뉴' })).toBeHidden();
  await expect(page.getByRole('complementary', { name: '관리자 사이드 내비게이션' })).toBeVisible();
});

test('계정 관리 경로로 이동하면 해당 전역 메뉴가 활성화된다', async ({ page }) => {
  await page.goto('/admin/accounts');
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByRole('link', { name: '계정 관리' })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: '계정 관리' })).toBeVisible();
});

test('대회 생성 경로에서는 대회별 사이드바를 표시하지 않는다', async ({ page }) => {
  await page.goto('/admin/contest/create');
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByRole('combobox', { name: '관리할 대회' })).toHaveCount(0);
});

test('대회 목록에서 대회별 관리로 이동하고 루트로 돌아온다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('link', { name: '대회 목록', exact: true }).click();
  await page.getByRole('link', { name: /제6회PNU창의융합SW해커톤/ }).click();
  await expect(page).toHaveURL(/\/admin\/contest\/1\/projects$/);
  await expect(page.getByRole('combobox', { name: '관리할 대회' })).toBeVisible();
  await expect(page.getByRole('link', { name: '프로젝트 관리' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: '대시보드', exact: true }).click();
  await expect(page.getByRole('combobox', { name: '관리할 대회' })).toHaveCount(0);
});

test('대회 선택을 변경하면 선택한 대회 관리 화면으로 이동한다', async ({ page }) => {
  await page.goto('/admin/contest/1/projects');
  const contestSelect = page.getByRole('combobox', { name: '관리할 대회' });
  await contestSelect.click();
  await page.getByRole('option', { name: '제5회PNU창의융합SW해커톤' }).click();
  await expect(page).toHaveURL('/admin/contest/2/projects');
  await expect(contestSelect).toContainText('제5회PNU창의융합SW해커톤');
});

test.describe('대회 조회 중', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-loading'] });

  test('로딩 UI를 표시한 뒤 대회 선택을 제공한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.locator('nav .animate-pulse')).toBeVisible();
    await expect(sidebar.getByRole('combobox', { name: '관리할 대회' })).toBeVisible();
  });
});

test.describe('대회가 없는 경우', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-empty'] });

  test('비활성 선택과 안내를 표시한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    const contestSelect = page.getByRole('combobox', { name: '관리할 대회' });
    await expect(contestSelect).toBeDisabled();
    await expect(contestSelect).toContainText('대회를 선택해주세요');
  });
});

test.describe('대회 조회에 실패한 경우', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-error'] });

  test('오류와 재시도 동작을 표시한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.getByText('데이터 조회 중 오류가 발생했습니다.')).toBeVisible();
    await expect(sidebar.getByRole('button', { name: '다시 시도' })).toBeVisible();
  });
});
