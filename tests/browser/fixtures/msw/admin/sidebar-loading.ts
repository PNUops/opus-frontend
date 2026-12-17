import { delay, http, HttpResponse } from 'msw';
import { mockContestsResponse } from '../../../../../src/mocks/data/contest';

export const handlers = [
  http.get('/api/contests', async () => {
    await delay(500);
    return HttpResponse.json(mockContestsResponse);
  }),
];
