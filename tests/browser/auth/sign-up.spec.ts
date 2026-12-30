import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import { expectMswReady } from '../support/ready';

test.use({ viewport: { width: 350, height: 740 } });

const submitSignUp = async (page: Page) => {
  await page.getByPlaceholder('비밀번호 확인').fill('Test123!');
  const submitted = page.waitForRequest(
    (request) => request.url().endsWith('/api/sign-up') && request.method() === 'POST',
  );
  await page.getByRole('button', { name: '회원가입', exact: true }).click();
  const request = await submitted;
  await expect(page).toHaveURL('/signin');
  return request.postDataJSON();
};

test('학생으로 선택한 뒤 완료한 정보를 수정하고 변경된 이메일을 인증해 가입한다', async ({ page }) => {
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

  const typeSelection = page.getByRole('group', { name: '가입 유형을 선택해 주세요', exact: true });
  await expect(typeSelection).toBeVisible();
  await expect(name).toBeHidden();
  await page.getByRole('button', { name: '학생', exact: true }).click();
  await expect(name).toBeFocused();
  await expect(typeSelection).toBeHidden();
  await name.fill('테스트');
  await name.press('Enter');
  const studentNumber = page.getByRole('textbox', { name: '학번' });
  await studentNumber.fill('202600001');
  await page.getByRole('button', { name: '이름 테스트 수정' }).click();
  await name.fill('수정한 이름');
  await next.click();
  await expect(studentNumber).toHaveValue('202600001');
  await next.click();
  await expect(email).toBeVisible();
  await expect(page.getByRole('button', { name: '학번 202600001 수정' })).toHaveText('202600001');
  await expect(code).toBeHidden();
  await email.fill('first@pusan.ac.kr');
  await sendCode.click();
  await expect(page.getByRole('status')).toContainText('first@pusan.ac.kr로 인증 메일 발송을 요청했어요');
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
  await expect(page.getByRole('status')).toContainText('updated@pusan.ac.kr로 인증 메일 발송을 요청했어요');
  await expect(code).toHaveValue('');
  await code.fill('123456');
  await next.click();
  await expect(password).toBeFocused();
  await expect(password).toHaveValue('Test123!');
  expect(verifiedEmails).toEqual(['first@pusan.ac.kr', 'updated@pusan.ac.kr']);
  expect(await submitSignUp(page)).toMatchObject({
    name: '수정한 이름',
    email: 'updated@pusan.ac.kr',
    memberType: 'STUDENT',
    studentId: '202600001',
  });
});

test('교직원으로 선택하면 교번의 앞자리 0을 유지해 가입한다', async ({ page }) => {
  await page.goto('/signup');
  await expectMswReady(page);
  await page.getByRole('button', { name: '교직원', exact: true }).click();
  const name = page.getByPlaceholder('이름', { exact: true });
  await name.fill('테스트 교직원');
  await name.press('Enter');
  const staffNumber = page.getByRole('textbox', { name: '교번' });
  await expect(staffNumber).toHaveAttribute('inputmode', 'numeric');
  await staffNumber.fill('S123');
  await expect(staffNumber).toHaveValue('');
  await staffNumber.fill('002512345');
  await staffNumber.press('Enter');
  await expect(page.getByRole('button', { name: '교번 002512345 수정' })).toHaveText('002512345');
  await expect(page.getByText('교직원', { exact: true })).toBeHidden();
  await page.getByPlaceholder('이메일', { exact: true }).fill('staff@pusan.ac.kr');
  await page.getByRole('button', { name: '인증코드 전송' }).click();
  const code = page.getByPlaceholder('인증코드', { exact: true });
  await code.fill('123456');
  await code.press('Enter');
  await page.getByPlaceholder('비밀번호', { exact: true }).fill('Test123!');
  expect(await submitSignUp(page)).toMatchObject({ memberType: 'STAFF', studentId: '002512345' });
});
