import { expect, test } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/quick-actions'] });

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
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
  await expect(page.getByText('전체 12건')).toBeVisible();
  await onTime.click();
  await expect(table.getByRole('cell', { name: '제출 완료' })).toHaveCount(2);
  await late.click();
  await expect(table.getByRole('cell', { name: '지각 제출' })).toHaveCount(1);
  await page.getByRole('combobox', { name: '지각 제출' }).click();
  const completedGroup = page.getByRole('group', { name: '제출 완료', exact: true });
  await completedGroup.getByRole('option', { name: '전체', exact: true }).click();
  await expect(page.getByText('전체 3건')).toBeVisible();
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
  await expect(page.getByText('전체 1건')).toBeVisible();
  await expect(table.getByRole('cell', { name: 'OPS D' })).toBeVisible();
  await expect(missing).toBeVisible();

  await page.getByRole('combobox', { name: '기획서' }).click();
  await page.getByRole('option', { name: '전체 항목' }).click();
  await expect(page.getByRole('combobox', { name: '제출 항목' })).toBeVisible();
  await page.getByRole('combobox', { name: '1 분과' }).click();
  await page.getByRole('option', { name: '전체 분과' }).click();
  await expect(page.getByRole('combobox', { name: '분과', exact: true })).toBeVisible();
});
