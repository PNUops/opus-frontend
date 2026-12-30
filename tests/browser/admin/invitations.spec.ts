import { test, expect } from '../fixtures/test';
import { expectMswReady } from '../support/ready';
import { decodeJwt } from 'jose';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';
test.use({ mockModules: ['admin/sidebar', 'admin/invitations'] });

test('작업 버튼 그룹은 헤더 중앙에 놓이고 모바일 상태 필터는 집계 카드와 동기화된다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/admin/invitations');
  const table = page.getByRole('table', { name: '외부멘토 초대 목록' });
  await expect(table.getByRole('button', { name: '재발급' })).toHaveCount(2, { timeout: 30_000 });
  const offsets = await table.evaluate((element: HTMLTableElement) => {
    const header = element.tHead!.rows[0].cells;
    const bounds = header[header.length - 1].getBoundingClientRect();
    return Array.from(element.tBodies[0].rows).flatMap((row) => {
      const buttons = row.cells[row.cells.length - 1].querySelectorAll('button');
      if (!buttons.length) return [];
      const left = buttons[0].getBoundingClientRect().left;
      const right = buttons[buttons.length - 1].getBoundingClientRect().right;
      return [Math.abs((left + right - bounds.left - bounds.right) / 2)];
    });
  });
  expect(offsets).toHaveLength(2);
  expect(Math.max(...offsets)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 350, height: 740 });
  const summary = page.getByRole('region', { name: /대회의 초대 현황/ });
  await summary.getByRole('button', { name: /수락 완료/ }).click();
  await page.getByRole('button', { name: /필터/ }).click();
  const sheet = page.getByRole('dialog', { name: '초대 목록 필터' });
  await expect(sheet.getByRole('combobox', { name: '초대 상태' })).toHaveText('수락 완료');
  await sheet.getByRole('button', { name: '초기화' }).click();
  await sheet.getByRole('button', { name: '결과 보기' }).click();
  await expect(summary.getByRole('button', { name: /전체\s*4건/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('list', { name: '외부멘토 초대 목록' }).getByRole('listitem')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(350);
});

test.describe('대회 필터 전환', () => {
  test.use({ mockModules: ['admin/sidebar', 'admin/invitation-contest-loading'] });

  test('목록 응답을 기다릴 때 각 셀은 스켈레톤이고 응답 후 해당 초대를 열 수 있다', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
    ]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/admin/invitations');
    const summary = page.getByRole('region', { name: /대회의 초대 현황/ });
    const results = page.getByRole('region', { name: '초대 검색 결과' });
    const rows = results.locator('tbody tr');
    await expect(results).toBeVisible({ timeout: 30_000 });
    await expect(rows).toHaveCount(4);
    await expect(results.getByRole('button', { name: '취소', exact: true })).toBeVisible();
    await expect(summary.getByRole('button', { name: /전체\s*4건/ })).toBeVisible();

    await page.getByRole('combobox', { name: '초대 현황을 볼 대회' }).click();
    await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
    await expect(results.getByRole('status')).toContainText('외부멘토 초대 목록을 불러오는 중입니다.');
    await expect(rows).toHaveCount(5);
    await expect(rows.first().locator('td .animate-pulse')).toHaveCount(5);
    await expect(results.locator('tbody button')).toHaveCount(0);
    await expect(summary.getByRole('button', { name: /전체\s*4건/ })).toBeVisible();

    await page.evaluate(() => window.dispatchEvent(new Event('release-invitation-summary')));
    await expect(summary.getByRole('button', { name: /전체\s*1건/ })).toBeVisible();
    await expect(rows).toHaveCount(5);
    await page.evaluate(() => window.dispatchEvent(new Event('release-invitation-list')));
    await expect(results.getByRole('status')).toHaveCount(0);
    await expect(rows).toHaveCount(1);
    await results.getByRole('button', { name: /배정 상세/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});

test('대회별 초대 집계에서 상태를 바꾸면 검색어가 유지되고 목록이 필터링된다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/admin/invitations');
  const summary = page.getByRole('region', { name: /대회의 초대 현황/ });
  const results = page.getByRole('region', { name: '초대 검색 결과' });
  const search = page.getByRole('searchbox');
  await expect(summary.getByRole('button', { name: /전체\s*4건/ })).toHaveAttribute('aria-pressed', 'true');
  await search.fill('mentor@pusan.ac.kr');
  await expect(results.getByRole('cell').filter({ hasText: 'mentor@pusan.ac.kr' })).toHaveCount(2);
  await summary.getByRole('button', { name: /초대 대기\s*1건/ }).click();
  await expect(results.getByText('조건에 맞는 초대가 없습니다.')).toBeVisible();
  await summary.getByRole('button', { name: /수락 완료\s*2건/ }).click();
  await page.getByRole('combobox', { name: '초대 현황을 볼 대회' }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  await expect(summary.getByRole('heading')).toHaveText('선택한 대회의 초대 현황');
  await expect(summary.getByRole('button', { name: /수락 완료\s*1건/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(summary.getByRole('button', { name: /전체\s*1건/ })).toBeVisible();
  await expect(results.getByRole('cell').filter({ hasText: 'mentor@pusan.ac.kr' })).toHaveCount(1);
  await expect(search).toHaveValue('mentor@pusan.ac.kr');
});
test('로그인 후 원래 초대로 돌아오고 명시적으로 수락해야 새 토큰을 적용한다', async ({ page, context }) => {
  await page.goto('/invitations/mock-demo-1');
  await expectMswReady(page);
  await page.getByRole('button', { name: '로그인하고 초대 확인' }).click();
  await page.getByLabel('이메일', { exact: true }).fill('test@pusan.ac.kr');
  await page.getByLabel('비밀번호', { exact: true }).fill('test');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await expect(page).toHaveURL('/invitations/mock-demo-1');
  await page.getByRole('button', { name: '초대 수락', exact: true }).click();
  await expect(page.getByRole('link', { name: '지도 활동 보기' })).toBeVisible();
  const session = (await context.cookies()).find((cookie) => cookie.name === 'access_token');
  expect(decodeJwt(session!.value)).toMatchObject({ sub: '1001', roles: expect.arrayContaining(['ROLE_외부멘토']) });
});
test('Google 로그인을 취소한 뒤 같은 초대에서 다시 로그인할 수 있다', async ({ page, baseURL }) => {
  let canceled = true;
  await page.route(new URL('/api/oauth2/authorization/google', baseURL).href, async (route) => {
    const query = canceled ? 'error=access_denied' : 'token=' + mockSignInResponsesByEmail['test@pusan.ac.kr'].token;
    canceled = false;
    await route.fulfill({ status: 302, headers: { location: '/oauth/callback?' + query } });
  });
  await page.goto('/invitations/mock-demo-1');
  await expectMswReady(page);
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.getByRole('button', { name: '로그인하고 초대 확인' }).click();
    await page.getByRole('button', { name: 'Google 계정으로 로그인' }).click();
    await expect(page).toHaveURL('/invitations/mock-demo-1');
  }
  await expect(page.getByRole('button', { name: '초대 수락' })).toBeVisible();
});

test('수락 중 링크가 교체되면 재조회하고 이전 이메일과 대회명을 제거한다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['test@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/invitations/changed-link');
  await expectMswReady(page);
  await expect(page.getByText('test@pusan.ac.kr')).toBeVisible();
  await page.getByRole('button', { name: '초대 수락' }).click();
  await expect(page.getByText('새로 발급된 초대 링크를 이용해 주세요.')).toBeVisible();
  await expect(page.getByText('test@pusan.ac.kr')).toHaveCount(0);
  await expect(page.getByText('초대 검증 대회')).toHaveCount(0);
});
test('좁은 화면에서 발급·재발급 결과를 확인하고 초대를 취소한다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.setViewportSize({ width: 350, height: 800 });
  await page.goto('/admin/invitations');
  await expectMswReady(page);
  await page.getByRole('button', { name: '초대 링크 발급' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox', { name: '대회', exact: true }).click();
  await page.getByRole('option', { name: '제6회PNU창의융합SW해커톤' }).click();
  await dialog.getByLabel('이름').fill('테스트 멘토');
  await dialog.getByLabel('이메일').fill('test@pusan.ac.kr');
  await dialog.getByRole('button', { name: '링크 발급' }).click();
  const issued = await dialog.getByLabel('초대 링크').inputValue();
  await page.keyboard.press('Escape');
  const summary = page.getByRole('region', { name: '전체 대회의 초대 현황' });
  await expect(summary.getByRole('button', { name: /전체\s*5건/ })).toBeVisible();
  await expect(summary.getByRole('button', { name: /초대 대기\s*2건/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(350);
  const row = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: /테스트 멘토/ }) });
  await row.getByRole('button', { name: '재발급', exact: true }).click();
  await expect(dialog.getByRole('button', { name: /초 후 재발급/ })).toBeDisabled();
  const recipient = await context.newPage();
  await recipient.goto(issued);
  await expect(recipient.getByText('test@pusan.ac.kr')).toBeVisible();
  await dialog.getByRole('button', { name: '초대 링크 재발급' }).click({ timeout: 15000 });
  const reissued = await dialog.getByLabel('초대 링크').inputValue();
  expect(reissued).not.toBe(issued);
  await recipient.reload();
  await expect(recipient.getByText('새로 발급된 초대 링크를 이용해 주세요.')).toBeVisible();
  await page.keyboard.press('Escape');
  await row.getByRole('button', { name: '취소', exact: true }).click();
  await dialog.getByRole('button', { name: '초대 취소' }).click();
  await expect(dialog).toBeHidden();
  await expect(summary.getByRole('button', { name: /초대 대기\s*1건/ })).toBeVisible();
  await expect(summary.getByRole('button', { name: /취소\s*1건/ })).toBeVisible();
  await expect(row.getByRole('button', { name: '재발급', exact: true })).toHaveCount(0);
  await recipient.goto(reissued);
  await expect(recipient.getByText(/취소된 초대입니다/)).toBeVisible();
  await recipient.close();
  await page.getByRole('searchbox', { name: '이름 또는 이메일 검색' }).fill('테스트 멘토');
  await expect(page.getByRole('list', { name: '외부멘토 초대 목록' }).getByRole('listitem')).toHaveCount(1);
  await expect(row).toBeVisible();
  await expect(page.getByRole('button', { name: '이력' })).toHaveCount(0);
  await page.getByRole('searchbox').fill('수락한 멘토');
  await page.getByRole('button', { name: /배정 상세/ }).click();
  await expect(dialog.getByText('대회에 참여 중이며 담당 팀은 없습니다.')).toBeVisible();
  await expect(dialog.getByRole('link', { name: '대회 멘토 배정 관리' })).toHaveAttribute(
    'href',
    '/admin/contest/1/roles',
  );
});

test('R087 다른 계정으로 수락하면 초대 이메일로 다시 로그인할 수 있다', async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: 'access_token', value: mockSignInResponsesByEmail['admin@pusan.ac.kr'].token, url: baseURL! },
  ]);
  await page.goto('/invitations/mock-demo-1', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '초대 수락', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('초대받은 이메일의 계정으로 다시 로그인');
  await page.getByRole('button', { name: '초대받은 계정으로 다시 로그인' }).click();
  await expect(page).toHaveURL('/signin');
  await expect(page.getByText('초대받은 이메일의 계정으로 로그인해 주세요.')).toBeVisible();
});
