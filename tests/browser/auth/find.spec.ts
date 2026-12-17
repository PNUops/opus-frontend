import { expect, test } from '../fixtures/test';
import { expectMswReady } from '../support/ready';

test.use({ mockModules: ['auth/find'], viewport: { width: 350, height: 740 } });

test.beforeEach(async ({ page }) => {
  await page.goto('/find');
  await expectMswReady(page);
});

test('번호를 수정해 아이디를 다시 찾고, 이전 결과는 제출 전에 노출하지 않는다', async ({ page }) => {
  const number = page.getByRole('textbox', { name: '학번 또는 교번' });
  await number.fill('123');
  await number.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: '회원을 찾을 수 없습니다.' })).toBeVisible();
  await expect(number).toBeHidden();
  await page.getByRole('button', { name: '다시 찾기' }).click();
  await expect(number).toHaveValue('123');
  await number.fill('002512345');
  await number.press('Enter');
  const email = page.getByText('staff@pusan.ac.kr', { exact: true });
  await expect(email).toBeVisible();
  await page.getByRole('button', { name: '다시 찾기' }).click();
  await expect(number).toHaveValue('002512345');
  await expect(email).toBeHidden();
  await page.getByRole('link', { name: '로그인으로 돌아가기' }).click();
  await expect(page).toHaveURL('/signin');
});

test('인증코드 오류를 수정하고 이메일 변경 후 재인증한 계정의 비밀번호만 변경한다', async ({ page }) => {
  await page.getByRole('button', { name: '비밀번호 찾기' }).click();
  const email = page.getByLabel('이메일', { exact: true });
  const send = page.getByRole('button', { name: '인증코드 전송' });
  const code = page.getByLabel('인증코드', { exact: true });
  const password = page.getByPlaceholder('비밀번호', { exact: true });
  await email.fill('student@pusan.ac.kr');
  await send.click();
  await code.fill('111111');
  await code.press('Enter');
  await expect(page.getByText('인증코드를 확인해 주세요.')).toBeVisible();
  await expect(password).toBeHidden();
  await code.fill('123456');
  await code.press('Enter');
  await expect(password).toBeFocused();
  await password.fill('Test123!');
  await page.getByRole('button', { name: '이메일 student@pusan.ac.kr 수정' }).click();
  await email.fill('staff@pusan.ac.kr');
  await expect(password).toBeHidden();
  await send.click();
  await code.fill('123456');
  await code.press('Enter');
  await expect(password).toHaveValue('');
  await password.fill('NewTest123!');
  await page.getByPlaceholder('비밀번호 확인').fill('NewTest123!');
  const request = page.waitForRequest(
    (req) => req.method() === 'PATCH' && req.url().endsWith('/api/sign-in/password-reset'),
  );
  await page.getByRole('button', { name: '비밀번호 변경' }).click();
  expect((await request).postDataJSON()).toEqual({ email: 'staff@pusan.ac.kr', newPassword: 'NewTest123!' });
  await expect(page).toHaveURL('/signin');
});
