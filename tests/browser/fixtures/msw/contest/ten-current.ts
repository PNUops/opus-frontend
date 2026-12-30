import { http, HttpResponse } from 'msw';
import { mockCurrentContestsResponse } from '../../../../../src/mocks/data/contest';

const contests = Array.from({ length: 10 }, (_, index) => ({
  ...mockCurrentContestsResponse[0],
  contestId: index + 1,
  contestName: `우선순위 ${index + 1} 대회`,
}));

let current = [...contests];
export const handlers = [
  http.get('/api/contests/current', () => HttpResponse.json(current)),
  http.get('/api/contests', () =>
    HttpResponse.json(
      contests.map((c) => ({
        ...c,
        categoryId: 1,
        updatedAt: c.voteStartAt,
        isCurrent: current.includes(c),
      })),
    ),
  ),
  http.patch('/api/contests/:contestId/current', async ({ params, request }) => {
    const contest = contests.find((c) => c.contestId === Number(params.contestId));
    if (!contest) return new HttpResponse(null, { status: 404 });
    const { isCurrent } = (await request.json()) as { isCurrent: boolean };
    if (isCurrent && current.length >= 10) return new HttpResponse(null, { status: 400 });
    current = current.filter((c) => c !== contest);
    if (isCurrent) current.push(contest);
    return new HttpResponse(null, { status: 204 });
  }),
];
