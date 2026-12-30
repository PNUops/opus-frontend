import { delay, http, HttpResponse } from 'msw';

const sendStatuses = [503, 429, 201, 503, 201];

export const handlers = [
  http.post('/api/sign-in/password-reset/email-auth', async () => {
    if (sendStatuses.length === 5) await delay(500);
    const status = sendStatuses.shift() ?? 429;
    if (status === 201) return new HttpResponse(null, { status });

    return HttpResponse.json(
      {
        message:
          status === 503
            ? '인증 메일 요청이 많습니다. 잠시 후 다시 시도해주세요.'
            : '24시간 내 요청 횟수를 초과했습니다. 24시간 후 다시 시도해주세요.',
      },
      { status },
    );
  }),
  http.patch('/api/sign-in/password-reset/email-auth', async ({ request }) => {
    const { authCode } = (await request.json()) as { authCode: string };
    // 재전송이 접수된 뒤에도 최초 발송 코드만 유효한 경우를 재현합니다.
    return authCode === '123456'
      ? new HttpResponse(null, { status: 204 })
      : HttpResponse.json({ message: '이메일 인증 코드 만료 시간이 초과되었습니다.' }, { status: 400 });
  }),
];
