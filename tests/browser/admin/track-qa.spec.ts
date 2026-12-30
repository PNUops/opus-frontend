import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
test.use({ mockModules: ['admin/sidebar', 'admin/track-qa'] });
test.beforeEach(async ({ context, baseURL, page }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/contest/1/tracks', { waitUntil: 'domcontentloaded' });
});

test('R344 실패한 A를 닫고 B를 삭제하면 오류와 대상이 분리된다', async ({ page }) => {
  const dialog = page.getByRole('dialog');
  for (const name of ['QA A', 'QA B']) {
    await page
      .getByText(name, { exact: true })
      .locator('..')
      .getByRole('button', { name: '항목 작업' })
      .click({ timeout: 60000 });
    await page.getByRole('button', { name: '삭제', exact: true }).click();
    await expect(dialog).toContainText(name);
    await expect(dialog.getByText('삭제에 실패했어요.', { exact: false })).toHaveCount(0);
    await dialog.getByRole('button', { name: '삭제', exact: true }).click();
    if (name === 'QA A') {
      await expect(dialog.getByText('삭제에 실패했어요.', { exact: false })).toBeVisible();
      await dialog.getByRole('button', { name: '닫기', exact: true }).last().click();
    }
  }
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('QA A', { exact: true })).toBeVisible();
  await expect(page.getByText('QA B', { exact: true })).toHaveCount(0);
});

test('R112 생성 성공 후 새 분과 입력란은 비어 있다', async ({ page }) => {
  const open = page.getByRole('button', { name: /새 분과/ });
  await open.click({ timeout: 60000 });
  const input = page.getByRole('textbox', { name: '분과 이름' });
  await input.fill('QA 신규');
  await page.getByRole('button', { name: '추가하기' }).click();
  await expect(page.getByText('QA 신규', { exact: true })).toBeVisible();
  await open.click();
  await expect(input).toHaveValue('');
});

test('R453–455 분과 기본 이미지 등록·교체·삭제가 미리보기에 반영된다', async ({ page }) => {
  await page
    .getByText('QA A', { exact: true })
    .locator('..')
    .getByRole('button', { name: '항목 작업' })
    .click({ timeout: 60000 });
  await page.getByRole('button', { name: '수정', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const file = dialog.locator('input[type=file]');
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmQAAAABJRU5ErkJggg==',
    'base64',
  );
  const img = dialog.getByRole('img', { name: '현재 분과 기본 이미지' });
  await expect(dialog.getByText('등록된 이미지가 없어요.')).toBeVisible();
  await file.setInputFiles({ name: 'first.png', mimeType: 'image/png', buffer: png });
  await expect(img).toBeVisible();
  const firstUrl = await img.getAttribute('src');
  await expect(dialog.getByRole('button', { name: '이미지 교체' })).toBeEnabled();
  await file.setInputFiles({ name: 'second.png', mimeType: 'image/png', buffer: png });
  await expect(img).not.toHaveAttribute('src', firstUrl!);
  await dialog.getByRole('button', { name: '이미지 삭제' }).click();
  await expect(dialog.getByText('등록된 이미지가 없어요.')).toBeVisible();
});
