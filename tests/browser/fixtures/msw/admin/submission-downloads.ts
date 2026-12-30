import { http, HttpResponse } from 'msw';
import type { GetSubmissionArchivesResponseDto } from '../../../../../src/types/DTO/submissionDto';

export const handlers = [
  http.get('/api/contests/:contestId/submissions/downloads', () =>
    HttpResponse.json<GetSubmissionArchivesResponseDto>({
      targets: [
        {
          submissionTypeId: 1,
          submissionItemName: '기획서',
          trackId: 1,
          trackName: 'A',
          submittedTeamCount: 1,
          estimatedSize: 1024,
        },
        {
          submissionTypeId: 1,
          submissionItemName: '기획서',
          trackId: 2,
          trackName: 'B',
          submittedTeamCount: 1,
          estimatedSize: 1024,
        },
        {
          submissionTypeId: 2,
          submissionItemName: '보고서',
          trackId: 1,
          trackName: 'A',
          submittedTeamCount: 1,
          estimatedSize: 1024,
        },
      ],
    }),
  ),
];
