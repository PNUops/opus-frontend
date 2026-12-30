import type { BrowserContext, Page } from '@playwright/test';

import { test, expect } from '../fixtures/test';
import { mockSignInResponsesByEmail } from '../../../src/mocks/data/sign-in';

test.use({ mockModules: ['project/edit'] });

const signIn = (context: BrowserContext, baseURL: string | undefined, email: string) =>
  context.addCookies([{ name: 'access_token', value: mockSignInResponsesByEmail[email].token, url: baseURL! }]);

const saveAndGetBody = async (page: Page, method: string) => {
  const request = page.waitForRequest((req) => req.method() === method && /\/api\/teams(\/\d+)?$/.test(req.url()));
  await page.getByRole('button', { name: '저장', exact: true }).click();
  return (await request).postDataJSON();
};

test('관리자는 분과가 없는 대회에 팀을 등록할 수 있다', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL, 'admin@pusan.ac.kr');
  await page.goto('/admin/contest/2/projects/create');
  await expect(page.getByText('등록된 분과가 없어요.')).toBeVisible();
  await page.getByPlaceholder('프로젝트 이름을 입력해주세요.').fill('새 프로젝트');

  expect(await saveAndGetBody(page, 'POST')).toMatchObject({ contestId: 2, trackId: null });
  await expect(page.getByRole('status').getByText('생성이 완료되었어요')).toBeVisible();
});

for (const email of ['admin@pusan.ac.kr', 'test@pusan.ac.kr']) {
  test(`분과가 없는 팀의 정보를 수정할 수 있다 (${email})`, async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, email);
    await page.goto('/contest/2/teams/edit/2');
    await page.getByPlaceholder('프로젝트 이름을 입력해주세요.').fill('바꾼 이름');

    expect(await saveAndGetBody(page, 'PATCH')).toMatchObject({ trackId: null, projectName: '바꾼 이름' });
    await expect(page.getByRole('status').getByText('수정이 완료되었어요')).toBeVisible();
  });
}

test('관리자는 분과를 비울 수 있다', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL, 'admin@pusan.ac.kr');
  await page.goto('/contest/1/teams/edit/1');
  await expect(page.getByRole('button', { name: '저장', exact: true })).toBeDisabled();
  await page.getByRole('combobox', { name: 'AI & 데이터' }).click();
  await page.getByRole('option', { name: '분과 없음' }).click();
  await expect(page.getByRole('combobox', { name: '분과 없음' })).toBeVisible();

  expect(await saveAndGetBody(page, 'PATCH')).toMatchObject({ contestId: 1, trackId: null });
});

test('팀원에게는 분과 없음이 보이지 않는다', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL, 'test@pusan.ac.kr');
  await page.goto('/contest/1/teams/edit/1');
  await page.getByRole('combobox', { name: 'AI & 데이터' }).click();
  await expect(page.getByRole('option', { name: 'AI & 데이터' })).toBeVisible();
  await expect(page.getByRole('option', { name: '분과 없음' })).toHaveCount(0);
});

test('분과가 필수인 대회에서 분과가 없으면 팀원은 저장할 수 없다', async ({ page, context, baseURL }) => {
  await signIn(context, baseURL, 'test@pusan.ac.kr');
  await page.goto('/contest/3/teams/edit/3');
  await page.getByPlaceholder('프로젝트 이름을 입력해주세요.').fill('바꾼 이름');
  await expect(page.getByRole('combobox', { name: '분과를 선택해주세요.' })).toBeVisible();
  await expect(page.getByRole('button', { name: '저장', exact: true })).toBeDisabled();
});
