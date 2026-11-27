import { test, expect } from '../fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/find');
  await page.evaluate(async () => {
    const modulePath = '/tests/browser/support/accountFiltersHarness.tsx';
    const harness = await import(modulePath);
    harness.mount();
  });
  await expect(page.getByTestId('changes')).toHaveText('0');
  const startTime = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: startTime });
  await page.clock.pauseAt(new Date(startTime.getTime() + 1000));
});

test('search displays immediately and applies only the last input after 300ms', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: '회원 이름 또는 이메일 검색' });
  await page.getByRole('button', { name: 'Next page' }).click();
  await search.fill('Al');
  await page.clock.runFor(200);
  await search.fill('Alice');
  await expect(search).toHaveValue('Alice');
  await page.clock.runFor(299);
  await expect(page.getByTestId('changes')).toHaveText('0');
  await expect(page.getByTestId('page')).toHaveText('2');
  await page.clock.runFor(1);
  await expect(page.getByTestId('changes')).toHaveText('1');
  await expect(page.getByTestId('applied')).toContainText('"search":"Alice"');
  await expect(page.getByTestId('page')).toHaveText('1');
  await page.clock.runFor(1000);
  await expect(page.getByTestId('changes')).toHaveText('1');
});

test('rapid selections, select all and reset update checkboxes immediately and commit once', async ({ page }) => {
  await page.getByRole('button', { name: '계정 상태 전체', exact: true }).click();
  const active = page.getByRole('checkbox', { name: '활성', exact: true });
  const suspended = page.getByRole('checkbox', { name: '정지', exact: true });
  await active.check();
  await page.clock.runFor(100);
  await suspended.check();
  await expect(active).toBeChecked();
  await expect(suspended).toBeChecked();
  await expect(page.getByTestId('changes')).toHaveText('0');
  await page.clock.runFor(300);
  await expect(page.getByTestId('changes')).toHaveText('1');
  await expect(page.getByTestId('applied')).toContainText('"statuses":["active","suspended"]');
  await page.getByRole('button', { name: '계정 상태 선택 초기화' }).click();
  await expect(active).not.toBeChecked();
  await expect(suspended).not.toBeChecked();
  await page.clock.runFor(100);
  await page.getByRole('button', { name: '계정 상태 전체 선택' }).click();
  await expect(active).toBeChecked();
  await expect(suspended).toBeChecked();
  await page.clock.runFor(300);
  await expect(page.getByTestId('changes')).toHaveText('2');
});

test('overlapping search and both filters preserve each other when debounced changes arrive', async ({ page }) => {
  await page.getByRole('searchbox').fill('Alice');
  await page.clock.runFor(100);
  await page.getByRole('button', { name: '계정 상태 전체', exact: true }).click();
  await page.getByRole('checkbox', { name: '활성', exact: true }).check();
  await page.keyboard.press('Escape');
  await page.clock.runFor(100);
  await page.getByRole('button', { name: '서비스 역할 전체', exact: true }).click();
  await page.getByRole('checkbox', { name: '일반 회원', exact: true }).check();
  await page.keyboard.press('Escape');
  await page.clock.runFor(300);
  await expect(page.getByTestId('applied')).toHaveText(
    JSON.stringify({ search: 'Alice', statuses: ['active'], roles: ['ROLE_회원'] }),
  );
  await expect(page.getByTestId('changes')).toHaveText('3');
});

test('external reset cancels pending selection and unmount cancels pending search', async ({ page }) => {
  await page.getByRole('button', { name: '계정 상태 전체', exact: true }).click();
  await page.getByRole('checkbox', { name: '활성', exact: true }).check();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'External reset' }).click();
  await page.clock.runFor(500);
  await expect(page.getByTestId('changes')).toHaveText('0');
  await expect(page.getByTestId('applied')).toHaveText(JSON.stringify({ search: '', statuses: [], roles: [] }));
  await page.getByRole('searchbox').fill('Alice');
  await page.getByRole('button', { name: 'Unmount filters' }).click();
  await page.clock.runFor(500);
  await expect(page.getByTestId('changes')).toHaveText('0');
});
