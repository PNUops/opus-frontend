import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['admin/quick-actions', 'admin/recent-activities'], timezoneId: 'Asia/Seoul' });
test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
});

test('대회를 선택해 팀을 등록하고 성공 시 닫힌다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  await expect(page.getByRole('button', { name: '등록하기' })).toBeDisabled();
  await page.getByRole('combobox', { name: '대상 대회 *' }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  await expect(page.getByRole('dialog', { name: '팀 일괄 등록' })).toContainText('제6회PNU창의융합SW해커톤');
  await page.locator('input[type=file]').setInputFiles({
    name: 'teams.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from('test'),
  });
  const request = page.waitForRequest(
    (req) => req.method() === 'POST' && req.url().endsWith('/api/contests/1/teams/bulk'),
  );
  await page.getByRole('button', { name: '등록하기' }).click();
  await request;
  await expect(page.getByRole('dialog', { name: '팀 일괄 등록' })).toBeHidden();
});

test('팀 등록 파일은 5MB를 초과하면 선택할 수 없다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  await page.getByRole('combobox', { name: '대상 대회 *' }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'large.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(page.getByText('파일 크기는 5MB 이하여야 합니다.')).toBeVisible();
  await expect(page.getByRole('button', { name: '등록하기' })).toBeDisabled();
});

test('팀 등록에 파일을 끌어다 놓으면 선택되고 삭제할 수 있다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  await page.getByRole('combobox', { name: '대상 대회 *' }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  const dialog = page.getByRole('dialog', { name: '팀 일괄 등록' });
  const dropArea = dialog.getByRole('button', { name: /엑셀 파일을 선택하거나/ }).locator('..');
  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(['teams'], 'teams.xlsx'));
    return transfer;
  });
  await dropArea.dispatchEvent('dragenter', { dataTransfer });
  await expect(dropArea).toHaveClass(/bg-blue-50/);
  await dropArea.dispatchEvent('drop', { dataTransfer });
  await expect(dialog.getByText('teams.xlsx')).toBeVisible();
  await expect(dialog.getByText('teams.xlsx').locator('../..')).not.toHaveClass(/bg-blue-50/);
  await dialog.getByRole('button', { name: '선택한 파일 삭제' }).click();
  await expect(dialog.getByRole('button', { name: '등록하기' })).toBeDisabled();
});

test('긴 파일 이름을 모바일에서 표시하고 대회를 바꾸면 선택을 초기화한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  const dialog = page.getByRole('dialog', { name: '팀 일괄 등록' });
  const contest = dialog.getByRole('combobox', { name: '대상 대회 *' });
  await contest.click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  const filename = `${'긴파일이름'.repeat(20)}.xlsx`;
  const file = {
    name: filename,
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from('test'),
  };
  await dialog.locator('input[type=file]').setInputFiles(file);
  const name = dialog.getByText(filename, { exact: true });
  await expect(name).toBeVisible();
  await expect(dialog.getByRole('button', { name: '등록하기' })).toBeEnabled();
  const nameBox = await name.boundingBox();
  const dialogBox = await dialog.boundingBox();
  expect(nameBox!.x + nameBox!.width).toBeLessThanOrEqual(dialogBox!.x + dialogBox!.width);
  await contest.click();
  await page.getByRole('option', { name: '제5회PNU창의융합SW해커톤' }).click();
  await expect(dialog.getByText(filename, { exact: true })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: '등록하기' })).toBeDisabled();
  await dialog.locator('input[type=file]').setInputFiles(file);
  await expect(dialog.getByRole('button', { name: '등록하기' })).toBeEnabled();
});

test('팀 등록 요청 중에는 파일을 삭제하거나 교체할 수 없다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  await page.getByRole('combobox', { name: '대상 대회 *' }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  const dialog = page.getByRole('dialog', { name: '팀 일괄 등록' });
  await page.locator('input[type=file]').setInputFiles({
    name: 'original.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from('test'),
  });
  await dialog.getByRole('button', { name: '등록하기' }).click();
  await expect(dialog.getByRole('button', { name: '선택한 파일 삭제' })).toBeDisabled();
  await expect(page.locator('input[type=file]')).toBeDisabled();
  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(['replacement'], 'replacement.xlsx'));
    return transfer;
  });
  await dialog.getByText('original.xlsx').locator('..').locator('..').dispatchEvent('drop', { dataTransfer });
  await expect(dialog.getByText('original.xlsx')).toBeVisible();
  await expect(dialog.getByText('replacement.xlsx')).toHaveCount(0);
  await expect(dialog).toBeHidden();
});

test('제출 일시 변경 시 선택한 현지 시각을 전송한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-15T03:00:00Z'));
  await page.goto('/admin');
  await page.getByRole('button', { name: /항목 추가/ }).click();
  await page.getByRole('button', { name: /제6회PNU창의융합SW해커톤/ }).click();
  const dialog = page.getByRole('dialog', { name: '제출 항목 추가' });
  await dialog.getByLabel('제출 항목 이름').fill('보고서');
  await dialog.getByRole('button', { name: '파일 형식 선택' }).click();
  await page.getByRole('button', { name: 'PDF .pdf', exact: true }).click();
  await dialog.getByRole('button', { name: '파일 형식 선택' }).click();
  await dialog.getByText('시작일시', { exact: true }).locator('..').getByRole('button').click();
  await page.getByLabel('시간', { exact: true }).fill('10:30');
  await dialog.getByRole('button', { name: '2026-10-15 10:30' }).click();
  const request = page.waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/submission-items'));
  await dialog.getByRole('button', { name: '추가', exact: true }).click();
  expect((await request).postDataJSON().startAt).toBe('2026-10-15T10:30:00');
});

test('팀 등록 실패 시 행별 오류를 표시한다', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('button', { name: /등록 시작/ }).click();
  await page.getByRole('combobox', { name: '대상 대회 *' }).click();
  await page.getByRole('option', { name: '제5회PNU창의융합SW해커톤' }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'teams.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from('test'),
  });
  await page.getByRole('button', { name: '등록하기' }).click();
  await expect(page.getByRole('dialog', { name: '템플릿 형식 오류' })).toContainText('5행 - 팀 이름은 필수입니다.');
});

test('제출 항목 폼에 선택한 대회를 표시하고 취소할 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/admin');
  await page.getByRole('button', { name: /항목 추가/ }).click();
  await expect(page.getByRole('heading', { name: '제출 항목 추가', exact: true })).toBeFocused();
  await page.getByRole('button', { name: /제6회PNU창의융합SW해커톤/ }).click();
  const dialog = page.getByRole('dialog', { name: '제출 항목 추가' });
  await expect(dialog).toContainText('제6회PNU창의융합SW해커톤');
  await expect(dialog.getByLabel('제출 항목 이름')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: /항목 추가/ })).toBeFocused();
});

test('모바일 대회 선택 패널은 내려가는 모션을 마친 뒤 포커스를 돌려준다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/admin');
  const trigger = page.getByRole('button', { name: /공지 작성/ });
  await trigger.click({ timeout: 60000 });
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveCSS('animation-name', 'sheet-rise');
  const finished = panel.evaluate(
    (element) =>
      new Promise<string>((resolve) => {
        element.addEventListener('animationend', (event) => {
          if (event instanceof AnimationEvent && event.target === element && event.animationName === 'sheet-fall')
            resolve(event.animationName);
        });
      }),
  );
  await panel.getByRole('button', { name: '취소' }).click();
  expect(await finished).toBe('sheet-fall');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('모바일 진행 대회 패널은 검색 결과가 비어도 위치와 높이를 유지한다', async ({ page }) => {
  await page.setViewportSize({ width: 350, height: 700 });
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  const trigger = page.getByRole('button', { name: '표시할 대회 추가' }).first();
  await trigger.click({ timeout: 60000 });
  const picker = page.getByRole('dialog', { name: '진행 중인 대회 추가' });
  await expect(picker.getByRole('heading')).toBeFocused();
  await expect(picker).toHaveCSS('bottom', '0px');
  const height = await picker.evaluate((el) => el.clientHeight);
  const search = picker.getByRole('searchbox');
  await search.fill('일치하지 않는 검색어');
  await expect(picker.getByRole('status')).toContainText('검색 결과가 없습니다');
  expect(await picker.evaluate((el) => el.clientHeight)).toBe(height);
  await picker.getByRole('button', { name: '취소' }).click();
  await expect(trigger).toBeFocused();
});

test.describe('진행 대회 10개', () => {
  test.use({
    mockModules: ['admin/quick-actions', 'admin/recent-activities', 'contest/ten-current'],
    viewport: { width: 350, height: 780 },
  });
  test('추가를 막고 홈에 1위부터 10위까지 순서대로 표시한다', async ({ page }) => {
    await page.goto('/admin');
    const list = page.getByRole('group', { name: '진행 중인 대회 설정' });
    await expect(list.getByRole('listitem')).toHaveCount(10, { timeout: 60000 });
    await expect(list.getByRole('button', { name: /대회 추가$/ })).toHaveCount(0);
    await list.getByRole('button', { name: '우선순위 10 대회 진행 중 설정 해제' }).click();
    await expect(list.getByRole('listitem')).toHaveCount(9);
    await list.getByRole('button', { name: /대회 추가$/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: '우선순위 10 대회 추가' }).click();
    await expect(list.getByRole('listitem')).toHaveCount(10);
    await expect(list.getByRole('button', { name: /대회 추가$/ })).toHaveCount(0);
    await page.goto('/');
    const gallery = page.getByRole('region', { name: '현재 진행 중인 대회 10개' });
    await expect(gallery.getByRole('button', { name: '대회 순서 편집' })).toHaveCount(0);
    await expect(gallery.getByRole('heading', { level: 2 }).filter({ hasText: /^우선순위/ })).toHaveText(
      Array.from({ length: 10 }, (_, i) => `우선순위 ${i + 1} 대회`),
      { timeout: 60000 },
    );
    expect(await gallery.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});

test('모바일 제출 항목에서 파일 형식을 삭제하고 스크롤 중 하단 버튼을 유지한다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/admin');
  await page.getByRole('button', { name: /항목 추가/ }).click();
  await page.getByRole('button', { name: /제6회PNU창의융합SW해커톤/ }).click();
  const dialog = page.getByRole('dialog', { name: '제출 항목 추가' });
  await dialog.getByRole('button', { name: '파일 형식 선택' }).click();
  await page.getByRole('button', { name: 'PDF .pdf', exact: true }).click();
  await page.keyboard.press('Escape');
  await dialog.getByRole('button', { name: 'PDF 파일 형식 삭제' }).click();
  await expect(dialog.getByRole('button', { name: 'PDF 파일 형식 삭제' })).toHaveCount(0);
  await expect(dialog.getByText('파일 형식을 선택해 주세요')).toBeVisible();
  const footer = dialog.getByRole('button', { name: '추가', exact: true });
  await expect(footer).toBeInViewport();
  await dialog.getByRole('combobox', { name: '공개 범위', exact: true }).scrollIntoViewIfNeeded();
  await expect(footer).toBeInViewport();
});

test('선택한 대회로 제출 항목을 저장하고 실패 시 입력을 유지한다', async ({ page }) => {
  await page.goto('/admin');
  for (const [contestName, contestId, shouldSucceed] of [
    ['제5회PNU창의융합SW해커톤', 2, false],
    ['제6회PNU창의융합SW해커톤', 1, true],
  ] as const) {
    await page.getByRole('button', { name: /항목 추가/ }).click();
    await page.getByRole('button', { name: new RegExp(contestName) }).click();
    const dialog = page.getByRole('dialog', { name: '제출 항목 추가' });
    await dialog.getByLabel('제출 항목 이름').fill('보고서');
    await dialog.getByRole('button', { name: '파일 형식 선택' }).click();
    await page.getByRole('button', { name: 'PDF .pdf', exact: true }).click();
    await page.getByRole('button', { name: 'DOCX .docx', exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    const request = page.waitForRequest(
      (req) => req.method() === 'POST' && req.url().endsWith(`/api/contests/${contestId}/submission-items`),
    );
    await dialog.getByRole('button', { name: '추가', exact: true }).click();
    const payload = (await request).postDataJSON();
    expect(payload.name).toBe('보고서');
    expect(payload.allowedFileFormats).toEqual(['PDF', 'DOCX']);
    if (shouldSucceed) {
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(/\/admin\/contest\/1\/submission-manage$/);
    } else {
      await expect(dialog.getByText('저장에 실패했어요.', { exact: false })).toBeVisible();
      await expect(dialog.getByLabel('제출 항목 이름')).toHaveValue('보고서');
      await dialog.getByRole('button', { name: '취소' }).click();
      await page
        .getByRole('dialog', { name: '작성을 취소하시겠어요?' })
        .getByRole('button', { name: '계속 작성' })
        .click();
      await expect(dialog.getByLabel('제출 항목 이름')).toHaveValue('보고서');
      await dialog.getByRole('button', { name: '취소' }).click();
      await page
        .getByRole('dialog', { name: '작성을 취소하시겠어요?' })
        .getByRole('button', { name: '작성 취소' })
        .click();
    }
  }
});

test('대회 공지를 대시보드에서 작성하고 실패 시 내용을 유지한다', async ({ page }) => {
  await page.goto('/admin');
  for (const [name, id, success] of [
    ['제5회PNU창의융합SW해커톤', 2, false],
    ['제6회PNU창의융합SW해커톤', 1, true],
  ] as const) {
    if (success) await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /공지 작성/ }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    const dialog = page.getByRole('dialog', { name: '공지사항 추가' });
    await expect(dialog).toContainText(name);
    await dialog.getByLabel('제목').fill('대회 안내');
    await dialog.getByLabel('본문').fill('공지 내용');
    const request = page.waitForRequest(
      (req) => req.method() === 'POST' && req.url().endsWith(`/api/contests/${id}/notices`),
    );
    await dialog.getByRole('button', { name: '추가' }).click();
    await expect(dialog.getByRole('button', { name: '취소' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    expect((await request).postDataJSON()).toEqual({ title: '대회 안내', description: '공지 내용' });
    if (success) {
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByRole('button', { name: /공지 작성/ })).toBeFocused();
    } else {
      await expect(dialog.getByText('저장에 실패했어요.', { exact: false })).toBeVisible();
      await expect(dialog.getByLabel('본문')).toHaveValue('공지 내용');
      await dialog.getByRole('button', { name: '취소' }).click();
      await page
        .getByRole('dialog', { name: '작성을 취소하시겠어요?' })
        .getByRole('button', { name: '계속 작성' })
        .click();
      await expect(dialog.getByLabel('본문')).toHaveValue('공지 내용');
      await dialog.getByRole('button', { name: '취소' }).click();
      await page
        .getByRole('dialog', { name: '작성을 취소하시겠어요?' })
        .getByRole('button', { name: '작성 취소' })
        .click();
    }
  }
});
