import { test, expect } from '../fixtures/test';
import { mockCurrentContestsResponse } from '../../../src/mocks/data/contest';

test('홈 스크롤에 카드와 장식이 다른 속도로 움직이고 동작 줄이기를 존중한다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const card = page.locator('.contest-gallery article').first();
  await expect(card).toBeVisible({ timeout: 60000 });
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const offsets = () =>
    card.evaluate((el) => {
      const y = (node: Element) => parseFloat(getComputedStyle(node).translate.split(' ')[1]);
      return [y(el), y(el.querySelector('.opus-contest-card__geometry')!)];
    });
  const [cardStart, decorationStart] = await offsets();
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: 'instant' }));
  await expect
    .poll(async () => {
      const [cardEnd, decorationEnd] = await offsets();
      return cardEnd > cardStart && decorationEnd < decorationStart;
    })
    .toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(card).toHaveCSS('translate', 'none');
  await expect(card.locator('.opus-contest-card__geometry')).toHaveCSS('translate', 'none');
});

test('기본 핸들러는 다른 테스트의 빈 데이터 override를 공유하지 않는다', async ({ page }) => {
  await page.goto('/');
  const contests = page.getByRole('region', {
    name: `현재 진행 중인 대회 ${mockCurrentContestsResponse.length}개`,
    exact: true,
  });
  await expect(contests.getByRole('link', { name: /대회 보기$/ })).toHaveCount(mockCurrentContestsResponse.length);
  await page.getByRole('button', { name: '로그인 / 회원가입', exact: true }).click();
  await expect(page).toHaveURL('/signin');
});

test.describe('진행 중인 대회가 없는 경우', () => {
  test.use({ mockModules: ['contest/empty'] });

  test('최근 대회를 표시하고 새로고침해도 시나리오를 유지한다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('region', { name: '최근 대회 3개', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('region', { name: '최근 대회 3개', exact: true }).getByRole('link')).toHaveCount(3);
    await expect(page.getByRole('region', { name: /^현재 진행 중인 대회/ })).toHaveCount(0);
  });
});
