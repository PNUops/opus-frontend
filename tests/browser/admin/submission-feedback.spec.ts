import { readFile } from 'node:fs/promises';
import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
test.use({ mockModules: ['admin/quick-actions', 'admin/submission-feedback'] });
test('R224–226 제출 상세에서 한글 파일 이름과 원본 바이트, 피드백 개수를 확인한다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/submission-manage', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '제출 현황', exact: true }).click();
  await page.getByRole('button', { name: '상세보기', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: '피드백 1' })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await dialog.getByRole('button', { name: /제출 결과.txt/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('제출 결과.txt');
  expect(await readFile((await download.path())!)).toEqual(Buffer.from('테스트 원본\n'));
  await dialog.getByRole('button', { name: '피드백 보기' }).click();
  await expect(dialog.getByText('첫 번째 피드백')).toBeVisible();
  await expect(dialog.getByText('역할 정보 없음')).toBeVisible();
});
