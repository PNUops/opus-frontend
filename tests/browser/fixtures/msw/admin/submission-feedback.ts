import { http, HttpResponse } from 'msw';
import type { SubmissionDetailResponseDto } from '../../../../../src/types/DTO/submissionDto';

const fileName = '제출 결과.txt';
const content = '테스트 원본\n';
const detail: SubmissionDetailResponseDto = {
  teamId: 97,
  submissionId: 72,
  teamName: '검증 팀',
  trackName: '분과 A',
  submissionItemName: '보고서',
  status: 'SUBMITTED',
  projectOverview: '검증 프로젝트',
  deadlineAt: '2026-12-30T12:00:00',
  firstSubmittedAt: '2026-12-17T12:00:00',
  lastModifiedAt: null,
  feedbackCount: 1,
  files: [{ fileId: 8, fileName, fileSize: new TextEncoder().encode(content).length }],
};
export const handlers = [
  http.get('/api/admin/contests/1/submissions', () => HttpResponse.json([detail])),
  http.get('/api/contests/1/submissions/72', () => HttpResponse.json(detail)),
  http.get('/api/contests/1/submissions', ({ request }) =>
    new URL(request.url).searchParams.get('teamId') === '97'
      ? HttpResponse.json([{ submissionId: 72, submissionItemId: 45 }])
      : new HttpResponse(null, { status: 404 }),
  ),
  http.get('/api/contests/1/teams/97/submission-items/45/feedbacks', () =>
    HttpResponse.json([
      {
        feedbackId: 91,
        memberId: 15,
        memberRoleType: null,
        memberName: null,
        description: '첫 번째 피드백',
        createdAt: '2026-12-18T12:00:00',
        updatedAt: null,
        files: [],
      },
    ]),
  ),
  http.get(
    '/api/contests/1/submissions/72/files/8',
    () =>
      new HttpResponse(content, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': "attachment; filename*=UTF-8''" + encodeURIComponent(fileName),
        },
      }),
  ),
];
