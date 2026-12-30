import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
import { test, expect } from '../fixtures/test';
import { attachScreenshot } from '../support/screenshot';

test.use({ mockModules: ['admin/sidebar', 'admin/account-filters'] });

for (const width of [1366, 350]) {
  test(`${width}px에서 역할 선택지가 모달 너비에 맞게 배치되고 복수 선택된다`, async ({
    page,
    context,
    baseURL,
  }, testInfo) => {
    const height = width === 350 ? 900 : 768;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: width === 350 ? 'reduce' : 'no-preference' });
    await context.addCookies([
      { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
    ]);
    await page.goto('/admin/accounts', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Bob 계정 작업' }).click({ timeout: 60000 });
    await page.getByRole('button', { name: '역할 변경' }).click();
    const dialog = page.getByRole('dialog', { name: 'OPUS 역할 변경' });
    const group = dialog.getByRole('group', { name: /변경할 OPUS 역할/ });
    const options = group.getByRole('checkbox');
    await expect(options).toHaveCount(4);
    const rows = await options.evaluateAll(
      (items) => new Set(items.map((item) => item.getBoundingClientRect().top)).size,
    );
    expect(rows).toBe(width === 350 ? 2 : 1);
    const body = dialog.getByRole('region', { name: '본문' });
    const dialogHeight = () => dialog.evaluate((el) => parseFloat(getComputedStyle(el).height));
    const openingHeight = await dialogHeight();
    expect(await body.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    if (width === 1366) expect(await body.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);

    const staff = group.getByRole('checkbox', { name: '직원' });
    const student = group.getByRole('checkbox', { name: '학생' });
    const memberCard = dialog.getByRole('group', { name: '회원 정보' });
    const preview = memberCard.getByRole('status');
    const currentLabel = preview.getByText('현재 역할', { exact: true });
    const pendingLabel = preview.getByText('변경 예정', { exact: true });
    const save = dialog.getByRole('button', { name: '역할 변경', exact: true });
    const keptStudent = preview.getByTitle('유지', { exact: true }).filter({ hasText: '학생' });
    await expect(currentLabel).toHaveCSS('opacity', '1');
    await expect(pendingLabel).toHaveCSS('opacity', '0');
    await expect(currentLabel).toHaveCSS('transition-duration', width === 350 ? '0s' : '0.2s');
    await expect(keptStudent).toBeVisible();
    await expect(save).toBeDisabled();
    const staffLabel = group.getByText('직원', { exact: true });
    await expect(staff).toHaveCSS('cursor', 'pointer');
    await expect(staffLabel).toHaveCSS('cursor', 'pointer');
    await dialog.getByRole('heading').hover();
    const uncheckedColor = await staff.evaluate((el) => getComputedStyle(el).backgroundColor);
    await staffLabel.hover();
    await expect(staff).not.toHaveCSS('background-color', uncheckedColor);
    await staffLabel.click();
    const closeHint = page.locator('[aria-live="polite"]').getByText(/아직 저장하지 않았어요/);
    await expect(closeHint).toHaveCount(0);
    await page.mouse.click(2, 2);
    await expect(closeHint).toBeVisible();
    await expect(closeHint.getByText('취소', { exact: true })).toBeVisible();
    await page.mouse.click(2, 2);
    await expect(closeHint).toHaveCount(1);
    await expect(staff).toBeChecked();
    await staff.hover();
    await expect(staff).toHaveCSS('filter', 'brightness(0.9)');
    await expect(student).toBeChecked();
    await expect(currentLabel).toHaveCSS('opacity', '0');
    await expect(pendingLabel).toHaveCSS('opacity', '1');
    const added = preview.getByTitle('추가 예정');
    await expect(added).toContainText('직원');
    await expect(added.getByText('+', { exact: true })).toBeVisible();
    await expect(keptStudent).toHaveCSS('text-decoration-line', 'none');
    await student.uncheck();
    const removed = preview.getByTitle('해제 예정');
    await expect(removed).toContainText('학생');
    await expect(removed).toHaveCSS('text-decoration-line', 'line-through');
    await expect(removed).toHaveCSS('transition-duration', width === 350 ? '0s' : '0.2s');
    await expect(preview.getByTitle('유지', { exact: true })).toContainText('관리자');
    await expect
      .poll(() =>
        preview
          .locator('[title]')
          .evaluateAll((chips) => new Set(chips.map((chip) => getComputedStyle(chip).color)).size),
      )
      .toBe(3);
    await expect(save).toBeEnabled();
    expect(await dialogHeight()).toBe(openingHeight);
    await attachScreenshot(page, testInfo, `account-roles-${width}`);
    const professor = group.getByRole('checkbox', { name: '교수' });
    const mentor = group.getByRole('checkbox', { name: '외부멘토' });
    await professor.check();
    await mentor.check();
    await expect(preview.getByTitle('추가 예정')).toHaveCount(3);
    expect(await dialogHeight()).toBe(openingHeight);
    await professor.uncheck();
    await mentor.uncheck();
    await staff.focus();
    await page.keyboard.press('Space');
    await expect(staff).not.toBeChecked();
    await expect(removed).toContainText('학생');
    await expect(added).toHaveCount(0);
    await expect(save).toBeDisabled();
    await student.check();
    await expect(closeHint).toHaveCount(0);
    await expect(currentLabel).toHaveCSS('opacity', '1');
    await expect(pendingLabel).toHaveCSS('opacity', '0');
    await expect(keptStudent).toHaveCSS('text-decoration-line', 'none');
    await expect(removed).toHaveCount(0);
    await expect(save).toBeDisabled();
    expect(await dialogHeight()).toBe(openingHeight);
    await page.setViewportSize({ width, height: 480 });
    await expect.poll(dialogHeight).toBeLessThanOrEqual(448);
    await body.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    expect(await body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expect(save).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width, height });
    await expect.poll(dialogHeight).toBe(openingHeight);
    await page.mouse.click(2, 2);
    await expect(dialog).toHaveCount(0);
  });
}
