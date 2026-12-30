import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/contests/1/tracks/11/thumbnail', () => {
    const status = Number(sessionStorage.getItem('qa-thumbnail-status') ?? 202);
    if (status === 200)
      return new HttpResponse(new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: 'image/svg+xml' }));
    return new HttpResponse(null, { status });
  }),
];
