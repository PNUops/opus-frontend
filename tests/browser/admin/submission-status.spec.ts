import { expect, test } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/quick-actions'] });

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
});

test.describe('제출 항목 설정 표', () => {
  test.use({ mockModules: ['admin/quick-actions', 'admin/submission-loading'] });

  test('조회 중에는 셀을 표시하고 열 너비 조절과 모바일 고정 작업 메뉴를 지원한다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/admin/contest/2/submission-manage');
    const loading = page.getByRole('status').filter({ hasText: '제출 항목 설정 목록을 불러오는 중입니다.' });
    await expect(loading.locator('tbody tr').first().locator('td .animate-pulse')).toHaveCount(8);
    await page.evaluate(() => window.dispatchEvent(new Event('release-settings')));
    const table = page.getByRole('table', { name: '제출 항목 설정 목록' });
    const handle = table.getByRole('separator', { name: '제출 항목 열 너비' });
    const header = table.getByRole('columnheader', { name: /제출 항목/ });
    const width = await header.evaluate((el) => el.getBoundingClientRect().width);
    const bar = page.getByRole('slider', { name: '제출 항목 설정 목록 가로 스크롤 위치' });
    const scroll = page.getByRole('region', { name: '제출 항목 설정 목록 가로 스크롤' });
    await expect(bar).toHaveCount(0);
    await handle.press('ArrowRight');
    await expect.poll(() => header.evaluate((el) => el.getBoundingClientRect().width)).toBe(width + 16);
    expect(await table.evaluate((el) => el.getBoundingClientRect().bottom > window.innerHeight)).toBe(true);
    await expect(bar).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => window.scrollBy(0, 180));
    await expect.poll(() => bar.evaluate((el) => Math.round(el.getBoundingClientRect().bottom))).toBe(900);
    await table.locator('tbody tr').last().scrollIntoViewIfNeeded();
    await expect(bar).toBeInViewport({ ratio: 1 });
    const tableBottom = await table.evaluate((el) => el.getBoundingClientRect().bottom);
    expect(await bar.evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(tableBottom, 0);
    await bar.press('End');
    await expect.poll(() => scroll.evaluate((el) => el.scrollLeft)).toBe(16);
    await scroll.evaluate((el) => {
      el.scrollLeft = 0;
    });
    await expect(bar).toHaveValue('0');
    await handle.press('Home');
    await expect(bar).toHaveCount(0);
    await page.setViewportSize({ width: 350, height: 800 });
    const action = table.getByRole('button', { name: '기획서 작업' });
    await expect(action).toBeInViewport({ ratio: 1 });
    const left = await action.evaluate((el) => el.getBoundingClientRect().left);
    await expect(bar).toBeInViewport({ ratio: 1 });
    const bounds = (await bar.boundingBox())!;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(bounds.x + 8, y);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2, y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => scroll.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await scroll.evaluate((el) => {
      el.scrollLeft = el.scrollWidth;
    });
    expect(await scroll.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await action.evaluate((el) => el.getBoundingClientRect().left)).toBeCloseTo(left, 0);
    await action.click();
    await expect(page.getByRole('button', { name: '수정', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '삭제', exact: true })).toBeVisible();
    await page.getByRole('button', { name: '제출 현황 보기' }).click();
    await expect(page.getByRole('status').filter({ hasText: '제출 현황 목록을 불러오는 중입니다.' })).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('release-statuses')));
    await expect(page.getByRole('list', { name: '제출 현황 목록' })).toBeVisible();
    await page.getByRole('button', { name: /필터/ }).click();
    await expect(page.getByRole('combobox', { name: '제출 항목' })).toHaveText('기획서');
  });
});

test('모바일에서 두 팀의 미제출 6건을 집계하고 마감 전후 항목을 함께 필터링한다', async ({ page }) => {
  await page.setViewportSize({ width: 350, height: 740 });
  await page.goto('/admin/contest/1/submission-manage');
  await page.getByRole('button', { name: '제출 현황', exact: true }).click();
  await expect(page.getByRole('button', { name: '전체 제출 대상 6건 대상 2팀' })).toBeVisible();
  const missing = page.getByRole('button', { name: '미제출 6건 미제출 항목이 있는 팀 2팀' });
  await missing.click();
  const list = page.getByRole('list', { name: '제출 현황 목록' });
  await expect(list.getByRole('listitem')).toHaveCount(6);
  await expect(list.getByText('마감 후 미제출', { exact: true })).toHaveCount(2);
  await expect(list.getByText('미제출', { exact: true })).toHaveCount(4);
  await page.getByRole('button', { name: '필터' }).click();
  const status = page.getByRole('combobox', { name: '제출 상태' });
  await expect(status).toHaveText('미제출');
  await status.click();
  const missingGroup = page.getByRole('group', { name: '미제출', exact: true });
  await expect(missingGroup.getByRole('option', { name: '전체', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await missingGroup.getByRole('option', { name: '마감 후' }).click();
  await expect(status).toHaveText('마감 후 미제출');
  await page.getByRole('button', { name: '결과 보기' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(2);
  await expect(missing).toHaveAttribute('aria-pressed', 'true');
  await expect(missing).toBeInViewport();
});

test('상태 카드와 드롭다운을 동기화하고 다른 조건과 대회 전체 집계를 유지한다', async ({ page }) => {
  await page.goto('/admin/contest/2/submission-manage');
  await page.getByRole('button', { name: '제출 현황', exact: true }).click();
  const total = page.getByRole('button', { name: '전체 제출 대상 15건 대상 5팀' });
  const missing = page.getByRole('button', { name: '미제출 12건 미제출 항목이 있는 팀 4팀' });
  const onTime = page.getByRole('button', { name: /^정시 제출 2건/ });
  const late = page.getByRole('button', { name: /^지각 제출 1건/ });
  const table = page.getByRole('table', { name: '제출 현황 목록' });
  const pagination = page.getByRole('navigation', { name: 'pagination' });

  await pagination.getByRole('link', { name: '2' }).click();
  await missing.click();
  await expect(pagination.getByRole('link', { name: '1' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('combobox', { name: '미제출' })).toBeVisible();
  await pagination.getByRole('link', { name: '2' }).click();
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await onTime.click();
  await expect(table.getByRole('cell', { name: '제출 완료' })).toHaveCount(2);
  await late.click();
  await expect(table.getByRole('cell', { name: '지각 제출' })).toHaveCount(1);
  await page.getByRole('combobox', { name: '지각 제출' }).click();
  const completedGroup = page.getByRole('group', { name: '제출 완료', exact: true });
  await completedGroup.getByRole('option', { name: '전체', exact: true }).click();
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await expect(onTime).toHaveAttribute('aria-pressed', 'true');
  await expect(late).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('combobox', { name: '제출 완료 전체' }).click();
  await page.getByRole('option', { name: '정시 제출', exact: true }).click();
  await expect(onTime).toHaveAttribute('aria-pressed', 'true');
  await expect(late).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('combobox', { name: '제출 항목' }).click();
  await page.getByRole('option', { name: '기획서' }).click();
  await page.getByRole('combobox', { name: '분과' }).click();
  await page.getByRole('option', { name: '1 분과' }).click();
  await page.getByRole('textbox', { name: '팀 이름으로 검색' }).fill('OPS');
  await expect(page.getByText('제출 현황이 없어요.')).toBeVisible();
  await total.click();
  await expect(page.getByRole('combobox', { name: '제출 상태' })).toBeVisible();
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(table.getByRole('cell', { name: 'OPS D' })).toBeVisible();
  await expect(missing).toBeVisible();

  await page.getByRole('combobox', { name: '기획서' }).click();
  await page.getByRole('option', { name: '전체 항목' }).click();
  await expect(page.getByRole('combobox', { name: '제출 항목' })).toBeVisible();
  await page.getByRole('combobox', { name: '1 분과' }).click();
  await page.getByRole('option', { name: '전체 분과' }).click();
  await expect(page.getByRole('combobox', { name: '분과', exact: true })).toBeVisible();
});
