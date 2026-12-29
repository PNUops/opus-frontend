import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
import { test, expect } from '../fixtures/test';
import { attachScreenshot } from '../support/screenshot';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters', 'admin/account-loading'] });

for (const width of [350, 1440]) {
  test(`${width}px에서 회원 요약과 계정 목록의 로딩 상태를 각각 표시한다`, async ({
    page,
    context,
    baseURL,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await context.addCookies([
      { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
    ]);
    await page.goto('/admin/accounts');

    const summary = page.getByRole('region', { name: '전체 회원 요약' });
    const summaryLoading = summary.getByRole('status');
    const listLoading = page.getByRole('status').filter({ hasText: '계정 목록을 불러오는 중입니다.' });
    await expect(summaryLoading).toHaveText('회원 요약을 불러오는 중입니다.', { timeout: 60000 });
    await expect(listLoading).toBeVisible();
    await expect(page.getByRole('searchbox')).toBeEnabled();
    const table = page.locator('table').filter({ has: page.locator('caption', { hasText: '계정 목록' }) });
    const columnWidths = () =>
      table.locator('thead th').evaluateAll((headers) => headers.map((header) => header.getBoundingClientRect().width));
    const loadingWidths = await columnWidths();
    expect(loadingWidths).toHaveLength(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await attachScreenshot(page, testInfo, `account-loading-${width}`);

    await page.evaluate(() => window.dispatchEvent(new Event('resolve-account-summary')));
    await expect(summaryLoading).toHaveCount(0);
    await expect(summary.getByRole('definition')).toHaveText(['3명', '2명', '1명']);
    await expect(listLoading).toBeVisible();

    await page.evaluate(() => window.dispatchEvent(new Event('resolve-account-list')));
    await expect(page.getByRole('cell', { name: 'Alice', exact: true })).toBeVisible();
    await expect(listLoading).toHaveCount(0);

    const emailHandle = table.getByRole('separator', { name: '이메일 열 너비' });
    const scrollbar = page.getByRole('slider', { name: '계정 목록 가로 스크롤 위치' });
    const expectedWidths = [...loadingWidths];
    if (width === 1440) {
      await expect(scrollbar).toHaveCount(0);
      expect(await columnWidths()).toEqual(loadingWidths);
      const bounds = (await emailHandle.boundingBox())!;
      const x = bounds.x + bounds.width / 2;
      const y = bounds.y + bounds.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 48, y);
      await page.mouse.up();
      await emailHandle.press('ArrowRight');
      expectedWidths[2] += 64;
      expect(await columnWidths()).toEqual(expectedWidths);
      await expect(scrollbar).toBeInViewport();
      await scrollbar.press('End');
      const viewport = page.getByRole('region', { name: '계정 목록 가로 스크롤' });
      await expect.poll(() => viewport.evaluate((element) => element.scrollLeft)).toBe(64);
    } else {
      await expect(emailHandle).toHaveCount(0);
      const scrollArea = page.getByRole('region', { name: '계정 목록 가로 스크롤' });
      const action = table.getByRole('button', { name: 'Alice 계정 작업' });
      const header = table.getByRole('columnheader', { name: '작업' });
      expect(await scrollArea.evaluate((el) => el.scrollLeft)).toBe(0);
      await expect(action).toBeInViewport({ ratio: 1 });
      await expect(header).toBeInViewport({ ratio: 1 });
      const actionLeft = await action.evaluate((el) => el.getBoundingClientRect().left);
      await expect(table.locator('tbody td').first()).toHaveCSS('white-space', 'nowrap');
      await scrollArea.evaluate((el) => (el.scrollLeft = el.scrollWidth));
      expect(await scrollArea.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      expect(await action.evaluate((el) => el.getBoundingClientRect().left)).toBeCloseTo(actionLeft, 0);
      await expect(header).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.getByRole('searchbox').fill('없는 회원');
    await expect(table.getByText('검색 조건에 맞는 회원이 없습니다.')).toBeVisible();
    if (width === 1440) {
      expect(await columnWidths()).toEqual(expectedWidths);
      await emailHandle.dblclick();
      expect(await columnWidths()).toEqual(loadingWidths);
      await expect(scrollbar).toHaveCount(0);
    }
  });
}
