import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/sign-in/:studentId/email-find', ({ params }) =>
    params.studentId === '002512345'
      ? HttpResponse.json({ email: 'staff@pusan.ac.kr' })
      : new HttpResponse(null, { status: 404 }),
  ),
  http.post('/api/sign-in/password-reset/email-auth', () => new HttpResponse(null, { status: 204 })),
  http.patch('/api/sign-in/password-reset/email-auth', async ({ request }) => {
    const { authCode } = (await request.json()) as { authCode: string };
    return authCode === '123456'
      ? new HttpResponse(null, { status: 204 })
      : HttpResponse.json({ message: '인증코드를 확인해 주세요.' }, { status: 400 });
  }),
  http.patch('/api/sign-in/password-reset', () => new HttpResponse(null, { status: 204 })),
];
