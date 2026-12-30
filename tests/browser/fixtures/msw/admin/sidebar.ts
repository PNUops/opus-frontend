import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/categories', () => HttpResponse.json([])),
  http.get('/api/notifications', () => HttpResponse.json([])),
  http.get('/api/admin/members', () =>
    HttpResponse.json({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 20 }),
  ),
  http.get('/api/admin/members/summary', () => HttpResponse.json({ activeCount: 0, withdrawnCount: 0 })),
  http.get('/api/contests/:contestId/team-detail-submissions', () => HttpResponse.json([])),
  http.get('/api/contests/:contestId/submission-items', () => HttpResponse.json([])),
  http.get('/api/contests/:contestId/tracks', () => HttpResponse.json([])),
];
