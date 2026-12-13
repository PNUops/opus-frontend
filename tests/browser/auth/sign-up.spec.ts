import { expect, test } from '../fixtures/test';
import { expectMswReady } from '../support/ready';

test.use({ viewport: { width: 350, height: 740 } });

test('완료한 정보를 수정하고 변경된 이메일을 인증한 뒤 회원가입한다', async ({ page }) => {
  await page.goto('/signup');
  await expectMswReady(page);
  const next = page.getByRole('button', { name: '다음', exact: true });
  const name = page.getByPlaceholder('이름', { exact: true });
  const email = page.getByPlaceholder('이메일', { exact: true });
  const password = page.getByPlaceholder('비밀번호', { exact: true });
  const code = page.getByPlaceholder('인증코드', { exact: true });
  const sendCode = page.getByRole('button', { name: '인증코드 전송' });
  const verifiedEmails: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'PATCH' && request.url().endsWith('/api/sign-up/email-auth')) {
      verifiedEmails.push(request.postDataJSON().email);
    }
  });

  await expect(name).toBeHidden();
  await page.getByRole('button', { name: '학생', exact: true }).click();
  await expect(name).toBeFocused();
  await expect(page.getByRole('group', { name: '회원가입 유형' })).toBeHidden();
  await name.fill('테스트');
  await name.press('Enter');
  const studentNumber = page.getByPlaceholder('학번');
  await studentNumber.fill('202600001');
  await page.getByRole('button', { name: '이름 테스트 수정' }).click();
  await name.fill('수정한 이름');
  await next.click();
  await expect(studentNumber).toHaveValue('202600001');
  await next.click();
  await expect(code).toBeHidden();
  await email.fill('first@pusan.ac.kr');
  await sendCode.click();
  await expect(page.getByRole('status')).toContainText('first@pusan.ac.kr로 인증 메일을 전송했어요');
  await code.fill('123456');
  await page.getByRole('button', { name: '이름 수정한 이름 수정' }).click();
  await next.click();
  await expect(email).toHaveValue('first@pusan.ac.kr');
  await expect(code).toHaveValue('123456');
  await code.press('Enter');
  await password.fill('Test123!');

  const editEmail = page.getByRole('button', { name: '이메일 first@pusan.ac.kr 수정' });
  await editEmail.click();
  await next.click();
  await expect(password).toHaveValue('Test123!');
  expect(verifiedEmails).toEqual(['first@pusan.ac.kr']);

  await editEmail.click();
  await email.fill('updated@pusan.ac.kr');
  await expect(code).toBeHidden();
  await next.click();
  await expect(email).toBeVisible();
  await expect(password).toBeHidden();
  await sendCode.click();
  await expect(page.getByRole('status')).toContainText('updated@pusan.ac.kr로 인증 메일을 전송했어요');
  await expect(code).toHaveValue('');
  await code.fill('123456');
  await next.click();
  await expect(password).toHaveValue('Test123!');
  expect(verifiedEmails).toEqual(['first@pusan.ac.kr', 'updated@pusan.ac.kr']);
  await page.getByPlaceholder('비밀번호 확인').fill('Test123!');
  const submitted = page.waitForRequest(
    (request) => request.url().endsWith('/api/sign-up') && request.method() === 'POST',
  );
  await page.getByRole('button', { name: '회원가입', exact: true }).click();
  expect((await submitted).postDataJSON()).toMatchObject({ name: '수정한 이름', email: 'updated@pusan.ac.kr' });
  await expect(page).toHaveURL('/signin');
});
