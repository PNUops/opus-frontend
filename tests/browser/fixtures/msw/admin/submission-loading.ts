import { http, HttpResponse } from 'msw';
import type { SubmissionItemResponseDto } from '../../../../../src/types/DTO/submissionDto';

function until(event: string) {
  return new Promise<void>((resolve) => window.addEventListener(event, () => resolve(), { once: true }));
}

const settings = until('release-settings');
const statuses = until('release-statuses');
const item: SubmissionItemResponseDto = {
  contestSubmissionItemId: 11,
  name: '기획서',
  trackName: null,
  startAt: '2026-10-01T00:00:00',
  endAt: '2026-10-31T23:59:00',
  allowLateSubmission: true,
  visibility: 'PUBLIC',
  operationStatus: 'CLOSED',
};

export const handlers = [
  http.get('/api/contests/:contestId/submission-items', async () => {
    await settings;
    return HttpResponse.json([
      item,
      ...Array.from({ length: 14 }, (_, i) => ({
        ...item,
        contestSubmissionItemId: i + 12,
        name: `제출 항목 ${i + 2}`,
      })),
    ]);
  }),
  http.get('/api/admin/contests/:contestId/submissions', async () => {
    await statuses;
  }),
];
