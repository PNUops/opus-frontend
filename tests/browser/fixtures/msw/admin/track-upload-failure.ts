import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('/api/contests/1/tracks/11/thumbnail', () => new HttpResponse(null, { status: 500 }), { once: true }),
];
