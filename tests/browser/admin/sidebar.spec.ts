import { test, expect } from '../fixtures/test';
import { expectMswReady } from '../support/ready';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/sidebar', 'admin/recent-activities'] });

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
    await expectMswReady(page);

    await expect(page.getByRole('complementary', { name: '관리자 사이드 내비게이션' })).toBeVisible();
    await expect(page.getByRole('banner')).toHaveCount(0);
    await expect(page.getByRole('button', { name: '프로필 메뉴 열기', exact: true })).toHaveCount(0);
    expect(personalRequests).toEqual([]);
  });
}

test('관리자 화면에서 서비스 홈으로 이동하면 공통 헤더와 프로필 메뉴를 표시한다', async ({ page }) => {
  await page.goto('/admin');
  await expectMswReady(page);
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await sidebar.getByRole('link', { name: '서비스 홈', exact: true }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('button', { name: '프로필 메뉴 열기', exact: true })).toBeVisible();
});

test('루트 메뉴에서 관리 영역으로 이동하고 현재 위치를 표시한다', async ({ page }) => {
  await page.goto('/admin');
  await expectMswReady(page);
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByRole('link', { name: '외부멘토 초대', exact: true })).toBeVisible();
  await sidebar.getByRole('link', { name: '대회 카테고리' }).click();
  await expect(page).toHaveURL(/\/admin#contest-categories$/);
  await expect(sidebar.getByRole('link', { name: '대회 카테고리' })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: '대회 카테고리' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '대회 목록', exact: true }).click();
  await expect(page.getByRole('heading', { name: '대회 목록', exact: true })).toBeInViewport();
  await sidebar.getByRole('link', { name: '대표 공지사항' }).click();
  await expect(page.getByRole('heading', { name: '대표 공지사항 목록' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '서비스 정보' }).click();
  await expect(page.getByRole('heading', { name: '서비스 관련 정보' })).toBeInViewport();
  await sidebar.getByRole('link', { name: '대시보드', exact: true }).click();
  await expect(sidebar.getByRole('link', { name: '대시보드', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('모바일 메뉴는 닫을 때 포커스를 돌려준다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  await expectMswReady(page);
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
  await expectMswReady(page);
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
  await expectMswReady(page);
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: '관리자 메뉴' })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole('dialog', { name: '관리자 메뉴' })).toBeHidden();
  await expect(page.getByRole('complementary', { name: '관리자 사이드 내비게이션' })).toBeVisible();
});

for (const width of [350, 1023]) {
  test(`${width}px에서는 상단 내비게이션에서 대회 메뉴 이동·대회 변경·대시보드 복귀를 처리한다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/admin/contest/1/projects');
    await expectMswReady(page);
    await expect(page.getByRole('complementary', { name: '관리자 사이드 내비게이션' })).toHaveCount(0);
    const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
    await trigger.click();
    const navigation = page.getByRole('dialog', { name: '관리자 메뉴' });
    await expect(page.getByRole('button', { name: /^관리 대상:/ })).toBeVisible();
    await expect(navigation.getByRole('link', { name: '계정 관리' })).toHaveCount(0);
    await expect(navigation.getByRole('link', { name: '외부멘토 초대', exact: true })).toHaveCount(0);
    await expect(navigation.getByRole('link', { name: '프로젝트 및 제출', exact: true })).toHaveAttribute(
      'aria-current',
      'location',
    );
    await navigation.getByRole('link', { name: '대회 기본 정보' }).click();
    await expect(page).toHaveURL('/admin/contest/1/manage');
    await expect(navigation).toBeHidden();

    await trigger.click();
    await page.getByRole('button', { name: /^관리 대상:/ }).click();
    await page.getByRole('button', { name: '제5회PNU창의융합SW해커톤', exact: true }).click();
    await expect(page).toHaveURL('/admin/contest/2/manage');
    await expect(navigation).toBeHidden();

    await trigger.click();
    await expect(page.getByRole('button', { name: /^관리 대상:/ })).toContainText('제5회PNU창의융합SW해커톤');
    await page.getByRole('button', { name: /^관리 대상:/ }).click();
    await page.getByRole('button', { name: '전체 관리로 이동' }).click();
    await expect(page).toHaveURL('/admin');
    await trigger.click();
    await expect(navigation.getByRole('link', { name: '계정 관리' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^관리 대상:/ })).toHaveText('전체 관리');
  });
}

test('모바일 관리자 화면에는 로고와 관리 메뉴 진입점이 한 번만 표시된다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  await expectMswReady(page);
  await expect(page.getByRole('banner')).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'OPUS Admin', exact: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: '관리자 메뉴 열기' })).toHaveCount(1);
});

test('대회 업무와 전체 관리 링크를 분리하고 제출 관리 업무와 방문 기록을 유지한다', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/') && ['PATCH', 'POST', 'DELETE', 'PUT'].includes(req.method()))
      writes.push(req.url());
  });
  await page.goto('/admin');
  await expectMswReady(page);
  const target = page.getByRole('button', { name: /^관리 대상:/ });
  const choose = async (name: string) => {
    await target.click();
    await page.getByRole('dialog', { name: '관리 대상 선택' }).getByRole('button', { name, exact: true }).click();
  };
  await choose('제6회PNU창의융합SW해커톤');
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  const settings = sidebar.getByRole('button', { name: '대회 설정' });
  await settings.hover();
  await expect(settings).toHaveAttribute('aria-expanded', 'false');
  await settings.click();
  await expect(settings).toHaveAttribute('aria-expanded', 'true');
  await settings.press('Enter');
  await expect(settings).toHaveAttribute('aria-expanded', 'false');
  await expect(sidebar.getByRole('link', { name: '외부멘토 초대' })).toHaveCount(0);
  await page
    .getByRole('navigation', { name: '프로젝트 및 제출' })
    .getByRole('link', { name: '제출 자료 관리' })
    .click();
  await choose('제5회PNU창의융합SW해커톤');
  await expect(page).toHaveURL('/admin/contest/2/submission-manage');
  await page.reload();
  await expect(target).toContainText('제5회');
  await page.goBack();
  await expect(page).toHaveURL('/admin/contest/1/submission-manage');
  await page.goForward();
  await expect(target).toContainText('제5회');
  await choose('전체 관리로 이동');
  await expect(sidebar.getByRole('link', { name: '계정 관리' })).toBeVisible();
  expect(writes).toEqual([]);
});

test('대회 선택은 열린 관리 메뉴와 분리되어 Escape 취소와 키보드 전환을 처리한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin/contest/1/projects');
  await expectMswReady(page);
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.hover();
  const navigation = page.getByRole('dialog', { name: '관리자 메뉴' });
  await expect(navigation).toBeVisible();
  const contestSelect = page.getByRole('button', { name: /^관리 대상:/ });
  await contestSelect.click();
  await expect(page.getByRole('dialog', { name: '관리 대상 선택' })).toBeVisible();
  await expect(navigation).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: '관리 대상 선택' })).toBeHidden();
  await expect(contestSelect).toBeFocused();
  await expect(page).toHaveURL('/admin/contest/1/projects');

  await contestSelect.press('Enter');
  await page.getByRole('searchbox', { name: '대회 검색' }).fill('제5회');
  await page.getByRole('button', { name: '제5회PNU창의융합SW해커톤', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/admin/contest/2/projects');
  await expect(navigation).toBeHidden();
  await expect(contestSelect).toContainText('제5회PNU창의융합SW해커톤');
});

test('상단 관리 메뉴는 마우스 호버로 열리고 패널에서 벗어나면 포커스를 옮기지 않고 닫힌다', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/admin');
  await expectMswReady(page);
  const originalFocus = page.getByRole('link', { name: '+ 새 대회', exact: true });
  await originalFocus.focus();
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.hover();
  const navigation = page.getByRole('dialog', { name: '관리자 메뉴' });
  await expect(navigation).toBeVisible();
  await expect(originalFocus).toBeFocused();
  await navigation.getByRole('link', { name: '계정 관리' }).hover();
  await expect(navigation).toBeVisible();
  await page.mouse.move(750, 890);
  await expect(navigation).toBeHidden();
  await expect(originalFocus).toBeFocused();
});

test.describe('터치 내비게이션', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('호버 없이 탭으로 관리 메뉴를 열고 닫을 수 있다', async ({ page }) => {
    await page.goto('/admin');
    await expectMswReady(page);
    await page.getByRole('button', { name: '관리자 메뉴 열기' }).tap();
    const navigation = page.getByRole('dialog', { name: '관리자 메뉴' });
    await expect(navigation).toBeVisible();
    await navigation.getByRole('button', { name: '관리자 메뉴 닫기' }).tap();
    await expect(navigation).toBeHidden();
  });
});

test('상단 관리 메뉴는 키보드·바깥 클릭으로 닫히며 페이지 스크롤을 잠그지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  await expectMswReady(page);
  const trigger = page.getByRole('button', { name: '관리자 메뉴 열기' });
  await trigger.focus();
  await trigger.press('ArrowDown');
  const navigation = page.getByRole('dialog', { name: '관리자 메뉴' });
  await expect(navigation).toBeVisible();
  expect(await page.locator('body').evaluate((body) => getComputedStyle(body).overflow)).not.toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(navigation).toBeVisible();
  await page.mouse.click(380, 830);
  await expect(navigation).toBeHidden();
});

test('계정 관리 경로로 이동하면 해당 전역 메뉴가 활성화된다', async ({ page }) => {
  await page.goto('/admin/accounts');
  await expectMswReady(page);
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByRole('link', { name: '계정 관리' })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: '계정 관리' })).toBeVisible();
});

test('대회 생성 경로에서는 대회별 사이드바를 표시하지 않는다', async ({ page }) => {
  await page.goto('/admin/contest/create');
  await expectMswReady(page);
  const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
  await expect(sidebar.getByRole('combobox', { name: '관리할 대회' })).toHaveCount(0);
});

test('대회 목록에서 대회별 관리로 이동하고 루트로 돌아온다', async ({ page }) => {
  await page.goto('/admin');
  await expectMswReady(page);
  await page.getByRole('link', { name: '대회 목록', exact: true }).click();
  await page.getByRole('link', { name: /제6회PNU창의융합SW해커톤/ }).click();
  await expect(page).toHaveURL(/\/admin\/contest\/1\/projects$/);
  await expect(page.getByRole('button', { name: /^관리 대상:/ })).toBeVisible();
  await expect(page.getByRole('link', { name: '프로젝트 관리' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: /^관리 대상:/ }).click();
  await page.getByRole('button', { name: '전체 관리로 이동' }).click();
  await expect(page.getByRole('button', { name: /^관리 대상:/ })).toHaveText('전체 관리');
});

test('대회 선택을 변경하면 선택한 대회 관리 화면으로 이동한다', async ({ page }) => {
  await page.goto('/admin/contest/1/projects');
  await expectMswReady(page);
  const contestSelect = page.getByRole('button', { name: /^관리 대상:/ });
  await contestSelect.click();
  await page.getByRole('button', { name: '제5회PNU창의융합SW해커톤', exact: true }).click();
  await expect(page).toHaveURL('/admin/contest/2/projects');
  await expect(contestSelect).toContainText('제5회PNU창의융합SW해커톤');
});

for (const path of [
  '/admin/contest/999',
  '/admin/contest/999/projects',
  '/admin/contest/999/manage',
  '/admin/contest/0/projects',
  '/admin/contest/invalid/projects',
]) {
  test(`유효하지 않은 대회 경로 ${path}에서는 관리 데이터를 요청하지 않고 대시보드로 이동한다`, async ({ page }) => {
    const contestRequests: string[] = [];
    page.on('request', (request) => {
      const pathname = new URL(request.url()).pathname;
      if (/^\/api\/contests\/(999|0|invalid)(\/|$)/.test(pathname)) contestRequests.push(pathname);
    });

    await page.goto(path);
    await expectMswReady(page);

    await expect(page).toHaveURL('/admin');
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.getByRole('combobox', { name: '관리할 대회' })).toHaveCount(0);
    await expect(sidebar.getByRole('link', { name: '대회 목록', exact: true })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: '계정 관리' })).toBeVisible();
    expect(contestRequests).toEqual([]);
  });
}

test.describe('대회 조회 중', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-loading'] });

  test('로딩 UI를 표시한 뒤 대회 선택을 제공한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    await expectMswReady(page);
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.locator('nav .animate-pulse')).toBeVisible();
    await expect(page).toHaveURL('/admin/contest/1/projects');
    await expect(page.getByRole('heading', { name: '프로젝트 관리', exact: true })).toHaveCount(0);
    await page.evaluate(() => window.dispatchEvent(new Event('resolve-sidebar-contests')));
    await expect(page.getByRole('button', { name: /^관리 대상:/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: '프로젝트 관리', exact: true })).toBeVisible();
  });
});

test.describe('대회가 없는 경우', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-empty', 'admin/recent-activities-empty'] });

  test('대시보드로 이동하고 전체 관리 메뉴를 표시한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    await expectMswReady(page);
    await expect(page).toHaveURL('/admin');
    await expect(page.getByRole('button', { name: /^관리 대상:/ })).toHaveText('전체 관리');
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.getByRole('link', { name: '대회 목록', exact: true })).toBeVisible();
  });
});

test.describe('대회 조회에 실패한 경우', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/sidebar-error'] });

  test('오류와 재시도 동작을 표시한다', async ({ page }) => {
    await page.goto('/admin/contest/1/projects');
    await expectMswReady(page);
    const sidebar = page.getByRole('complementary', { name: '관리자 사이드 내비게이션' });
    await expect(sidebar.getByText('데이터 조회 중 오류가 발생했습니다.')).toBeVisible();
    await expect(sidebar.getByRole('button', { name: '다시 시도' })).toBeVisible();
    await expect(page).toHaveURL('/admin/contest/1/projects');
    await expect(page.getByRole('heading', { name: '프로젝트 관리', exact: true })).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('button', { name: '다시 시도' })).toBeVisible();
  });
});

test('저장 전 대회 전환을 취소하면 입력이 유지되고 프로젝트 편집에서 전환하면 새 목록을 연다', async ({ page }) => {
  await page.goto('/admin/contest/1/manage');
  const target = page.getByRole('button', { name: /^관리 대상:/ });
  const name = page.getByRole('textbox', { name: '대회 이름' });
  await expect(name).toHaveValue('제6회PNU창의융합SW해커톤');
  await name.fill('저장 전 이름');
  await target.click();
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: '제5회PNU창의융합SW해커톤', exact: true }).click();
  await expect(page).toHaveURL('/admin/contest/1/manage');
  await expect(name).toHaveValue('저장 전 이름');
  await page.goto('/admin/contest/1/projects/1/edit');
  await target.click();
  await page.getByRole('button', { name: '제5회PNU창의융합SW해커톤', exact: true }).click();
  await expect(page).toHaveURL('/admin/contest/2/projects');
});
