import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
import { test, expect } from '../fixtures/test';
import { attachScreenshot } from '../support/screenshot';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters'], viewport: { width: 350, height: 500 } });

test('회원 탈퇴 모달의 본문을 스크롤해도 제목과 닫기·작업 버튼은 제자리에 있다', async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/accounts');
  const trigger = page.getByRole('button', { name: 'Alice 계정 작업' });
  await trigger.click();
  await page.getByRole('button', { name: '강제 탈퇴' }).click();

  const dialog = page.getByRole('dialog', { name: '회원 탈퇴' });
  const title = dialog.getByRole('heading', { name: '회원 탈퇴' });
  const close = dialog.getByRole('button', { name: '닫기', exact: true });
  const submit = dialog.getByRole('button', { name: '탈퇴 처리' });
  await expect(title).toBeFocused();
  await expect(submit).toBeInViewport({ ratio: 1 });
  await dialog.evaluate((el) =>
    Promise.all(el.getAnimations().map((animation) => animation.finished)).then(() => undefined),
  );
  const positions = () => Promise.all([title.boundingBox(), close.boundingBox(), submit.boundingBox()]);
  const before = await positions();
  const [heading, button] = before;
  expect(Math.abs(heading!.y + heading!.height / 2 - button!.y - button!.height / 2)).toBeLessThanOrEqual(1);
  const scrollBody = dialog.getByRole('region', { name: '본문' });
  const header = dialog.locator('[data-slot="dialog-header"]');
  await expect(header).toHaveCSS('opacity', '0', { pseudo: 'after' });
  expect(await scrollBody.evaluate((el) => el.scrollHeight)).toBeGreaterThan(
    await scrollBody.evaluate((el) => el.clientHeight),
  );
  await scrollBody.hover();
  await page.mouse.wheel(0, 1200);
  await expect
    .poll(() => scrollBody.evaluate((el) => Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight))
    .toBe(true);
  await expect(dialog.getByText('탈퇴 후 로그인과 신규 서비스 접근이 제한됩니다.')).toBeInViewport();
  await expect(header).toHaveCSS('opacity', '1', { pseudo: 'after' });
  expect(await positions()).toEqual(before);
  expect(await dialog.evaluate((el) => el.scrollTop)).toBe(0);
  await attachScreenshot(page, testInfo, 'account-dialog-scrolled');
  await scrollBody.focus();
  await page.keyboard.press('Home');
  await expect.poll(() => scrollBody.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(header).toHaveCSS('opacity', '0', { pseudo: 'after' });
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
