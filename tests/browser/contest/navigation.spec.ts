import { expect, test } from '../fixtures/test';

test('홈 대회 메뉴는 클릭으로 열리고 커서가 벗어나면 닫힌다', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const navigation = page.getByRole('navigation', { name: '대회 카테고리' });
  const panel = page.getByRole('dialog', { name: '대회 탐색' });
  const triggers = navigation.getByRole('button');
  for (const trigger of [triggers.first(), triggers.nth(1)]) {
    await trigger.hover({ timeout: 60000 });
    await page.waitForTimeout(250);
    await expect(panel).toBeHidden();
    await trigger.click();
    await expect(panel).toBeVisible();
    await panel.getByRole('heading', { name: '대회 둘러보기' }).hover();
    const viewport = page.viewportSize()!;
    await page.mouse.move(1, viewport.height - 1);
    await expect(panel).toBeHidden();
  }
});
