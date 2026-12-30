import { http, HttpResponse } from 'msw';
import { mockVoteReport } from '../../../../../src/mocks/data/voteReport';
import { mockVoteLogs } from '../../../../../src/mocks/data/statistics';
export const handlers = [
  http.get('/api/contests/1/votes/report', () =>
    HttpResponse.json({
      ...mockVoteReport,
      totalVoters: 3,
      voterRoles: [
        { role: 'ROLE_학생', voterCount: 2, ratio: 66.7 },
        { role: null, voterCount: 1, ratio: 33.3 },
      ],
      admissionYears: [
        { admissionYear: 2023, voterCount: 1, ratio: 33.3 },
        { admissionYear: null, voterCount: 2, ratio: 66.7 },
      ],
    }),
  ),
  http.get('/api/contests/1/vote-log', () =>
    HttpResponse.json({
      ...mockVoteLogs,
      totalElements: 1,
      content: [{ teamName: '검증 팀', voterName: null, voterEmail: null, votedAt: '2026-12-10T12:00:00' }],
    }),
  ),
];
