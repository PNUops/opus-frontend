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
    await page.getByRole('button', { name: `${name} 작업` }).click({ timeout: 60000 });
    await page.getByRole('button', { name: '분과 삭제', exact: true }).click();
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
  await input.fill(' ');
  await input.press('Tab');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await dialog.getByRole('button', { name: '닫기', exact: true }).last().click();
  await expect(dialog).toHaveCount(0);
});

for (const width of [350, 1440]) {
  test.describe(`${width}px 분과 모달`, () => {
    test.use({ viewport: { width, height: width === 350 ? 360 : 900 } });
    test('분과 카드는 화면 너비에 맞게 배치되고 업로더는 3:2 비율을 유지한다', async ({ page }) => {
      const cards = page.getByRole('list', { name: '분과 목록' }).getByRole('listitem');
      await expect(cards).toHaveCount(2, { timeout: 60000 });
      const hint = cards.first().getByRole('button', { name: /아직 분과 공통 썸네일/ });
      await expect(hint).toBeVisible();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(hint.locator('svg')).toHaveCSS('animation-name', 'pulse');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(hint.locator('svg')).toHaveCSS('animation-name', 'none');
      await hint.hover();
      await expect(hint.getByText('등록하기', { exact: true })).toHaveCSS('opacity', '1');
      await hint.click();
      const dialog = page.getByRole('dialog', { name: '분과 수정' });
      const picker = dialog.getByRole('button', { name: '대표 이미지 등록' });
      await expect(picker).toBeVisible();
      await expect(picker).toHaveAccessibleDescription(/권장 비율 3:2.*1500×1000px.*최대 5MB/);
      const frame = await dialog.getByRole('group', { name: '대표 이미지 업로더' }).boundingBox();
      const description = (await dialog.getByRole('list').boundingBox())!;
      expect(description.x + description.width).toBeLessThan(frame!.x);
      expect(frame!.width / frame!.height).toBeCloseTo(1.5, 2);
      expect(frame!.width).toBeLessThanOrEqual(144);
      const body = dialog.getByRole('region', { name: '본문' });
      expect(await body.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
      const header = dialog.locator('[data-slot="dialog-header"]');
      await expect(header).toHaveCSS('opacity', '0', { pseudo: 'after' });
      if (width === 350) {
        await page.setViewportSize({ width, height: 240 });
        await body.evaluate((el) => el.scrollTo(0, el.scrollHeight));
        await expect(header).toHaveCSS('opacity', '1', { pseudo: 'after' });
        await page.setViewportSize({ width, height: 360 });
        await expect(header).toHaveCSS('opacity', '0', { pseudo: 'after' });
      }
      const input = (await body.getByRole('textbox', { name: '분과 이름' }).boundingBox())!;
      const save = (await body.getByRole('button', { name: '이름 저장' }).boundingBox())!;
      expect(save.x).toBeGreaterThanOrEqual(input.x + input.width);
      expect(save.y).toBe(input.y);
      await expect(
        dialog.getByRole('button', { name: '닫기', exact: true }).last().locator('..').getByRole('button'),
      ).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(hint).toBeFocused();
      const first = (await cards.first().boundingBox())!;
      const second = (await cards.nth(1).boundingBox())!;
      if (width === 350) {
        expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      } else {
        expect(second.y).toEqual(first.y);
        expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
      }
    });
    for (const action of ['추가', '수정']) {
      test(`분과 ${action}에서 이름 오류는 입력란에 한 번 표시되고 값을 고쳐 저장할 수 있다`, async ({ page }) => {
        if (action === '추가') {
          await page.getByRole('button', { name: /새 분과/ }).click({ timeout: 60000 });
        } else {
          await page.getByRole('button', { name: 'QA A 작업' }).click({ timeout: 60000 });
          await page.getByRole('button', { name: '분과 수정', exact: true }).click();
        }
        const dialog = page.getByRole('dialog');
        const input = dialog.getByRole('textbox', { name: '분과 이름' });
        const submit = dialog.getByRole('button', { name: action === '추가' ? '추가하기' : '이름 저장' });
        await expect(input).toBeFocused();
        const layout = async () => [
          await dialog.evaluate((el: HTMLElement) => el.offsetHeight),
          await submit.evaluate((el: HTMLButtonElement) => el.offsetTop),
        ];
        const initialLayout = await layout();
        await expect(dialog.getByRole('alert')).toHaveCount(0);
        await input.fill(' ');
        await input.press('Tab');
        await expect(dialog.getByRole('alert')).toHaveCount(0);
        await expect(input).toHaveAttribute('aria-invalid', 'false');
        await expect(submit).toBeDisabled();
        expect(await layout()).toEqual(initialLayout);
        await input.fill('QA B');
        await expect(dialog.getByRole('alert')).toHaveCount(0);
        await submit.click();
        const message = '이미 사용 중인 분과 이름이에요.';
        await expect(input).toHaveAccessibleDescription(message);
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveValue('QA B');
        expect(await layout()).toEqual(initialLayout);
        await expect(submit).toBeInViewport({ ratio: 1 });
        await expect(page.getByText(message, { exact: false })).toHaveCount(1);
        await expect(page.locator('[aria-live="polite"]').filter({ hasText: message })).toHaveCount(0);
        await input.fill('QA 새 이름');
        await expect(dialog.getByRole('alert')).toHaveCount(0);
        expect(await layout()).toEqual(initialLayout);
        await submit.click();
        if (action === '수정') {
          await expect(submit).toBeDisabled();
          await dialog.getByRole('button', { name: '닫기', exact: true }).last().click();
        }
        await expect(dialog).toHaveCount(0);
        await expect(page.getByText('QA 새 이름', { exact: true })).toBeVisible();
      });
    }
  });
}

test.describe('분과 이미지 적용', () => {
  test.use({
    mockModules: ['admin/sidebar', 'admin/track-qa', 'admin/track-upload-failure'],
    viewport: { width: 350, height: 360 },
  });
  test('R453–455 선택·취소·재시도와 이미지 교체·삭제를 구분한다', async ({ page }) => {
    const cards = page.getByRole('list', { name: '분과 목록' }).getByRole('listitem');
    const card = cards.first();
    const other = cards.nth(1);
    const hint = card.getByRole('button', { name: /아직 분과 공통 썸네일/ });
    await hint.press('Enter', { timeout: 60000 });
    const panel = page.getByRole('dialog', { name: '분과 수정' });
    const file = panel.locator('input[type=file]');
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmQAAAABJRU5ErkJggg==',
      'base64',
    );
    const img = panel.getByRole('img', { name: '현재 분과 기본 이미지' });
    const picker = panel.getByRole('button', { name: '대표 이미지 등록' });
    let uploads = 0;
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/tracks/11/thumbnail')) uploads++;
    });
    await expect(picker).toBeEnabled({ timeout: 60000 });
    await file.setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('text') });
    const toasts = page.locator('[role="status"][aria-live="polite"]');
    await expect(toasts.getByText(/허용되지 않는 파일 형식/)).toBeVisible();
    await expect(panel.getByRole('alert')).toHaveCount(0);

    await picker.evaluate((element, bytes) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([Uint8Array.from(bytes)], 'first.png', { type: 'image/png' }));
      element.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer }));
    }, Array.from(png));
    await expect(img).toBeVisible();
    expect(uploads).toBe(0);
    await expect(toasts.getByText(/이미지 변경에 실패/)).toBeVisible({ timeout: 15000 });
    await file.setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await expect(toasts.getByText(/5MB를 초과/)).toBeVisible();
    await panel.getByRole('textbox', { name: '분과 이름' }).fill('이름만 변경');
    await panel.getByRole('button', { name: '이름 저장' }).click();
    await expect(picker).toBeEnabled();
    await file.setInputFiles({ name: 'first.png', mimeType: 'image/png', buffer: png });
    const uploader = panel.getByRole('group', { name: '대표 이미지 업로더' });
    const body = panel.getByRole('region', { name: '본문' });
    const edit = panel.getByRole('button', { name: '대표 이미지 교체' });
    await expect(edit).toBeEnabled();
    await uploader.hover();
    await expect(edit.locator('..')).toHaveCSS('opacity', '1');
    await edit.focus();
    await page.mouse.move(0, 0);
    await expect(edit.locator('..')).toHaveCSS('opacity', '1');
    await expect.poll(() => uploads, { timeout: 15000 }).toBe(2);
    await expect(edit).toBeEnabled();
    await file.setInputFiles({ name: 'second.png', mimeType: 'image/png', buffer: png });
    expect(uploads).toBe(2);
    await expect(panel.getByRole('timer')).toHaveText('5초 남음');
    const undo = panel.getByRole('button', { name: '되돌리기' });
    const undoBox = (await undo.boundingBox())!;
    const closeBox = (await panel.getByRole('button', { name: '닫기', exact: true }).last().boundingBox())!;
    expect(undoBox.height).toBe(closeBox.height);
    expect(Math.abs(undoBox.y - closeBox.y)).toBeLessThanOrEqual(1);
    await expect(panel.getByRole('timer')).toHaveText('4초 남음');
    await panel.getByRole('button', { name: '되돌리기' }).click();
    await page.waitForTimeout(5200);
    expect(uploads).toBe(2);
    await expect(img).toBeVisible();
    const removeImage = panel.getByRole('button', { name: '기본 이미지 삭제' });
    await expect(removeImage).toBeVisible();
    expect(await body.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(card.getByRole('button', { name: /분과 공통 썸네일이 등록되었어요/ })).toBeVisible();
    await card.getByRole('button', { name: '이름만 변경 작업' }).click();
    await expect(page.getByRole('button', { name: '기본 이미지 삭제' })).toHaveCount(0);
    await page.getByRole('button', { name: '분과 수정', exact: true }).click();
    await uploader.hover();
    await removeImage.click();
    await expect(picker).toBeEnabled();
    await expect(img).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(hint).toBeVisible();
    await expect(card.getByRole('button', { name: /분과 공통 썸네일이 등록되었어요/ })).toHaveCount(0);
    await expect(other.getByRole('button', { name: /아직 분과 공통 썸네일/ })).toBeVisible();
  });
});

test.describe('터치 화면의 분과 이미지 편집', () => {
  test.use({ hasTouch: true, viewport: { width: 350, height: 740 } });
  test('미등록 안내를 탭하면 수정 창에서 바로 썸네일을 등록하거나 교체할 수 있다', async ({ page }) => {
    const card = page.getByRole('list', { name: '분과 목록' }).getByRole('listitem').first();
    await card.getByRole('button', { name: /아직 분과 공통 썸네일/ }).tap({ timeout: 60000 });
    const panel = page.getByRole('dialog', { name: '분과 수정' });
    await panel.locator('input[type=file]').setInputFiles('src/assets/basicThumbnail.jpg');
    await expect(panel.getByRole('img', { name: '현재 분과 기본 이미지' })).toBeVisible();
    const replace = panel.getByRole('button', { name: '대표 이미지 교체' });
    await expect(replace.locator('..')).toHaveCSS('opacity', '1');
    const chooser = page.waitForEvent('filechooser');
    await replace.tap();
    expect((await chooser).isMultiple()).toBe(false);
    await panel.getByRole('button', { name: '닫기', exact: true }).last().tap();
    await expect(card.getByRole('button', { name: /아직 분과 공통 썸네일/ })).toHaveCount(0);
    const registered = card.getByRole('button', { name: /분과 공통 썸네일이 등록되었어요/ });
    await expect(registered).toBeFocused();
    await expect(registered.getByText('수정하기', { exact: true })).toBeVisible();
    await registered.tap();
    await expect(panel.getByRole('button', { name: '대표 이미지 교체' })).toBeVisible();
  });
});

test.describe('분과 썸네일 상태 전환', () => {
  test.use({
    mockModules: ['admin/sidebar', 'admin/track-qa', 'admin/track-conversion'],
    viewport: { width: 350, height: 640 },
  });

  test('변환 실패 시 폴링을 중단하고 재시도 후 완료하며 분과 삭제 시 예약을 취소한다', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (req) => {
      if (req.url().endsWith('/tracks/11/thumbnail') || req.url().endsWith('/tracks/12/thumbnail')) {
        requests.push(req.method() + ' ' + new URL(req.url()).pathname);
      }
    });
    const cards = page.getByRole('listitem').filter({ has: page.getByRole('heading') });
    const first = cards.filter({ hasText: 'QA A' });
    const second = cards.filter({ hasText: 'QA B' });
    const dialog = page.getByRole('dialog');

    await first.getByRole('button', { name: 'WebP 변환 중' }).click({ timeout: 60000 });
    await expect(dialog.getByText('WebP 변환 중')).toBeVisible();
    await page.evaluate(() => sessionStorage.setItem('qa-thumbnail-status', '500'));
    await expect(dialog.getByRole('button', { name: '다시 시도' })).toBeVisible();
    await expect(dialog.getByText('WebP 변환 중')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await first.getByRole('button', { name: /이미지 조회 실패/ }).click();
    const before = requests.length;
    await page.waitForTimeout(1800);
    expect(requests).toHaveLength(before);
    await page.evaluate(() => sessionStorage.setItem('qa-thumbnail-status', '202'));
    await dialog.getByRole('button', { name: '다시 시도' }).click();
    await expect(dialog.getByText('WebP 변환 중')).toBeVisible();
    await page.evaluate(() => sessionStorage.setItem('qa-thumbnail-status', '200'));
    await expect(dialog.getByRole('button', { name: '대표 이미지 교체' })).toBeEnabled();
    await expect(dialog.getByText('WebP 변환 중')).toHaveCount(0);
    await page.keyboard.press('Escape');

    await second.getByRole('button', { name: /아직 분과 공통 썸네일/ }).click();
    await dialog
      .locator('input[type=file]')
      .setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: Buffer.from([0]) });
    await expect(dialog.getByRole('button', { name: '되돌리기' })).toBeVisible();
    await page.keyboard.press('Escape');
    await second.getByRole('button', { name: 'QA B 작업' }).click();
    await page.getByRole('button', { name: '분과 삭제', exact: true }).click();
    await dialog.getByRole('button', { name: '삭제', exact: true }).click();
    await expect(second).toHaveCount(0);
    await page.waitForTimeout(5100);
    expect(requests.some((r) => r.startsWith('POST '))).toBe(false);
  });
});
