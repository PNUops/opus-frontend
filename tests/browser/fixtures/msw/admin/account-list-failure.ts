import { http, HttpResponse } from 'msw';

export const handlers = [http.get('/api/admin/members', () => new HttpResponse(null, { status: 500 }), { once: true })];
