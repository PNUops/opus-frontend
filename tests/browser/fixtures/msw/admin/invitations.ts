import { http, HttpResponse } from 'msw';

// Only the OAuth handoff and the race with an external reissue need overrides.
let replaced = false;
export const handlers = [
  http.post('/api/oauth2/set-redirect', () => new HttpResponse(null, { status: 200 })),
  http.get('/api/invitations/changed-link', () =>
    HttpResponse.json({
      status: replaced ? 'REPLACED' : 'PENDING',
      email: 'test@pusan.ac.kr',
      contestName: '초대 검증 대회',
      expiresAt: '2026-12-10T10:00:00',
      serverTime: '2026-12-09T10:00:00',
      role: 'ROLE_외부멘토',
    }),
  ),
  http.post('/api/invitations/changed-link/accept', () => {
    replaced = true;
    return HttpResponse.json({ message: '교체된 링크입니다.' }, { status: 409 });
  }),
];
