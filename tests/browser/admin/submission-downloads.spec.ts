import { expect, test } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/quick-actions', 'admin/submission-downloads'] });

test('부분 선택에서 보이는 제출물만 전체 선택하고 해제한다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/submission-manage');
  await page.getByRole('button', { name: '제출 파일 다운로드', exact: true }).click();
  const report = page.getByRole('checkbox', { name: '보고서 A 선택' });
  const planA = page.getByRole('checkbox', { name: '기획서 A 선택' });
  const planB = page.getByRole('checkbox', { name: '기획서 B 선택' });
  const selectAll = page.getByRole('checkbox', { name: '전체 선택', exact: true });
  await report.check();
  await expect(selectAll).toBeChecked({ indeterminate: true });
  await page.getByRole('combobox', { name: '제출 항목' }).click();
  await page.getByRole('option', { name: '기획서' }).click();
  await expect(selectAll).not.toBeChecked();
  await expect(selectAll).toHaveJSProperty('indeterminate', false);
  await planA.check();
  await expect(selectAll).toBeChecked({ indeterminate: true });
  await page.setViewportSize({ width: 350, height: 800 });
  const mobileSelectAll = page.getByRole('checkbox', { name: '표시된 항목 전체 선택' });
  await expect(mobileSelectAll).toBeChecked({ indeterminate: true });
  await mobileSelectAll.press('Space');
  await expect(mobileSelectAll).toBeChecked();
  await expect(planA).toBeChecked();
  await expect(planB).toBeChecked();
  await mobileSelectAll.click();
  await expect(planA).not.toBeChecked();
  await expect(planB).not.toBeChecked();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('combobox', { name: '기획서' }).click();
  await page.getByRole('option', { name: '제출 항목' }).click();
  await expect(report).toBeChecked();
  await expect(selectAll).toBeChecked({ indeterminate: true });
});
