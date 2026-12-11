import { http, HttpResponse } from 'msw';

export const handlers = [http.get('/api/contests', () => HttpResponse.json([]))];
