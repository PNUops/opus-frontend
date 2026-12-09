import { http, HttpResponse } from 'msw';

export const handlers = [http.get('/api/contests', () => HttpResponse.json({ message: '요청 실패' }, { status: 500 }))];
