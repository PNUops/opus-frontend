import { http, HttpResponse } from 'msw';
import { mockContestsResponse } from '../../../../../src/mocks/data/contest';

const contestsReady = new Promise<void>((resolve) => {
  window.addEventListener('resolve-sidebar-contests', () => resolve(), { once: true });
});

export const handlers = [
  http.get('/api/contests', async () => {
    await contestsReady;
    return HttpResponse.json(mockContestsResponse);
  }),
];
