import { http, HttpResponse } from 'msw';

import { defaultRequiredFields } from '../../../../../src/constants/requiredFields';
import { mockTeamDetail } from '../../../../../src/mocks/data/teams';

// 1번 대회: 분과 있음, 2번 대회: 분과 없음, 3번 대회: 분과 필수
export const handlers = [
  http.get('/api/categories', () => HttpResponse.json([])),
  http.get('/api/notifications', () => HttpResponse.json([])),
  http.get('/api/contests/:contestId/template', ({ params }) =>
    HttpResponse.json({ ...defaultRequiredFields, trackRequired: params.contestId === '3' }),
  ),
  http.get('/api/contests/:contestId/tracks', ({ params }) =>
    HttpResponse.json(params.contestId === '2' ? [] : [{ trackId: 3, trackName: 'AI & 데이터' }]),
  ),
  http.get('/api/teams/:teamId', ({ params }) =>
    HttpResponse.json({
      ...mockTeamDetail,
      teamId: Number(params.teamId),
      contestId: Number(params.teamId),
      trackId: params.teamId === '1' ? 3 : null,
      trackName: params.teamId === '1' ? 'AI & 데이터' : null,
      previewIds: [],
    }),
  ),
  http.get('/api/teams/:teamId/image/thumbnail', () =>
    HttpResponse.text('<svg xmlns="http://www.w3.org/2000/svg" />', { headers: { 'Content-Type': 'image/svg+xml' } }),
  ),
  http.get('/api/teams/:teamId/image/posters', () => new HttpResponse(null, { status: 404 })),
  http.post('/api/teams', () => HttpResponse.json({ teamId: 2 }, { status: 201 })),
  http.patch('/api/teams/:teamId', () => new HttpResponse(null, { status: 204 })),
];
