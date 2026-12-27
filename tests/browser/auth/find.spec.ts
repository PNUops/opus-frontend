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

test.describe('비동기 인증 메일 발송', () => {
  test.use({ mockModules: ['auth/find', 'auth/email-delivery'] });

  test('요청 실패를 구분하고 재전송 후에도 이전 코드로 인증할 수 있다', async ({ page }) => {
    const start = new Date('2026-12-27T00:00:00Z').getTime();
    await page.clock.setFixedTime(start);
    await page.getByRole('button', { name: '비밀번호 찾기' }).click();
    await page.getByLabel('이메일', { exact: true }).fill('student@pusan.ac.kr');

    const send = page.getByRole('button', { name: '인증코드 전송', exact: true });
    const resend = page.getByRole('button', { name: '재전송', exact: true });
    const code = page.getByLabel('인증코드', { exact: true });
    const timer = page.getByText(/^\d{1,2}:\d{2}$/);
    const status = (message: string) => page.getByRole('status').filter({ hasText: message });

    await send.click();
    await expect(page.getByRole('button', { name: '요청 중…', exact: true })).toBeDisabled();
    await expect(status('인증 메일 요청이 많습니다.')).toBeVisible();
    await expect(code).toBeHidden();
    await expect(send).toBeEnabled();

    await send.click();
    await expect(status('24시간 내 요청 횟수를 초과했습니다.')).toBeVisible();
    await expect(code).toBeHidden();
    await send.click();
    await expect(status('인증 메일 발송을 요청했어요')).toContainText('도착까지 시간이 걸릴 수 있어요.');
    await expect(timer).toHaveText('10:00');

    await code.fill('111111');
    await code.press('Enter');
    await expect(status('이메일 인증 코드 만료 시간이 초과되었습니다.')).toContainText('재전송해 주세요.');
    await code.fill('123456');

    await page.clock.setFixedTime(start + 29_000);
    await resend.click();
    await expect(status('인증 메일은 30초에 한 번만 보낼 수 있어요')).toBeVisible();
    await page.clock.setFixedTime(start + 30_000);
    await resend.click();
    await expect(status('인증 메일 요청이 많습니다.')).toBeVisible();
    await expect(timer).toHaveText('9:30');
    await expect(code).toHaveValue('123456');

    await resend.click();
    await expect(status('인증 메일 발송을 요청했어요')).toBeVisible();
    await expect(timer).toHaveText('10:00');
    await expect(code).toHaveValue('123456');

    await page.clock.setFixedTime(start + 630_000);
    await expect(timer).toBeHidden();
    await code.press('Enter');
    await expect(page.getByPlaceholder('비밀번호', { exact: true })).toBeFocused();
  });
});
