import type { GetSubmissionStatusesResponseDto, SubmissionStatus } from '@dto/submissionDto';
import { mockProjectsAdminResponse } from './contest';

const items = ['기획서', '중간 보고서', '최종 보고서'];
const missing: SubmissionStatus[] = ['NOT_SUBMITTED_AFTER_DEADLINE', 'NOT_SUBMITTED', 'NOT_SUBMITTED'];
const submitted: SubmissionStatus[] = ['LATE', 'SUBMITTED', 'SUBMITTED'];

export const getMockSubmissionStatuses = (contestId: number): GetSubmissionStatusesResponseDto => {
  const teams = contestId === 1 ? mockProjectsAdminResponse.slice(0, 2) : mockProjectsAdminResponse;

  return teams.flatMap(({ teamId, teamName, trackName }) => {
    const statuses = contestId !== 1 && teamId === 1 ? submitted : missing;
    return items.map((submissionItemName, index) => {
      const status = statuses[index];
      const hasSubmission = status === 'SUBMITTED' || status === 'LATE';
      const submittedAt = hasSubmission ? '2026-12-10T10:00:00' : null;
      return {
        teamId,
        teamName,
        trackName,
        submissionItemName,
        status,
        submissionId: hasSubmission ? teamId * 10 + index + 1 : null,
        firstSubmittedAt: submittedAt,
        lastModifiedAt: submittedAt,
      };
    });
  });
};
