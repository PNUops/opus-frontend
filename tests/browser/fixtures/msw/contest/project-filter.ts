import { http, HttpResponse } from 'msw';
import { mockTeams, mockTeamDetail } from '../../../../../src/mocks/data/teams';

export const handlers = [
  http.patch('/api/teams/1', () => HttpResponse.json({ message: 'QA internal error' }, { status: 500 })),
  http.get('/api/contests/:id/teams', ({ params }) =>
    HttpResponse.json(params.id === '2' ? [] : mockTeams.slice(0, 2)),
  ),
  http.get('/api/contests/1/tracks', () =>
    HttpResponse.json([
      { trackId: 1, trackName: '디자인' },
      { trackId: 2, trackName: '개발' },
    ]),
  ),
  http.get('/api/teams/:id', ({ params }) =>
    HttpResponse.json({
      ...mockTeamDetail,
      teamId: Number(params.id),
      trackId: Number(params.id),
      youTubePath: null,
      previewIds: [],
    }),
  ),
  http.get('https://api.github.com/repos/forink/platform', () => new HttpResponse(null, { status: 503 })),
];
