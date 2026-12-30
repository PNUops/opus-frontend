import { API_BASE_URL } from '../../constants/env';
import {
  mockContestsResponse,
  mockGroupedContestsResponse,
  mockContestBulkAddTeamsError,
  mockCurrentContestsResponse,
} from '../data/contest';
import { getMockSubmissionStatuses } from '../data/submission';
import { mockTeams } from '../data/teams';
import { http, HttpResponse } from 'msw';

const current = [...mockCurrentContestsResponse];
const catalogue = [
  ...mockContestsResponse,
  ...current
    .filter((c) => !mockContestsResponse.some((item) => item.contestId === c.contestId))
    .map((c) => ({
      ...c,
      categoryId: c.contestId,
      updatedAt: c.voteStartAt,
      isCurrent: true,
    })),
];
export const contestsHandler = [
  http.get(`${API_BASE_URL}/api/contests`, () => {
    return HttpResponse.json(
      catalogue.map((c) => ({ ...c, isCurrent: current.some((item) => item.contestId === c.contestId) })),
    );
  }),
  http.get(`${API_BASE_URL}/api/contests/current`, () => {
    return HttpResponse.json(current);
  }),
  http.patch(`${API_BASE_URL}/api/contests/:contestId/current`, async ({ params, request }) => {
    const item = catalogue.find((c) => c.contestId === Number(params.contestId));
    if (!item) return new HttpResponse(null, { status: 404 });
    const { isCurrent } = (await request.json()) as { isCurrent: boolean };
    const index = current.findIndex((c) => c.contestId === item.contestId);
    if (isCurrent && index < 0) {
      if (current.length >= 10) return new HttpResponse(null, { status: 409 });
      current.push(
        mockCurrentContestsResponse.find((c) => c.contestId === item.contestId) ?? {
          ...item,
          voteStartAt: item.updatedAt,
          voteEndAt: item.updatedAt,
        },
      );
    } else if (!isCurrent && index >= 0) current.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(`${API_BASE_URL}/api/contests/:contestId/teams/public`, () => HttpResponse.json(mockTeams)),
  http.get(`${API_BASE_URL}/api/sidebar`, () => HttpResponse.json(mockGroupedContestsResponse)),
  http.get(`${API_BASE_URL}/api/contests/:contestId/teams`, () => {
    return HttpResponse.json(mockTeams);
  }),
  // 대회 팀 설정 성공
  // http.post(`${API_BASE_URL}/api/contests/:contestId/teams/bulk`, () => {
  //   return HttpResponse.json(mockContestBulkAddTeamsResponse);
  // }),
  // 대회 팀 설정 오류
  http.post(`${API_BASE_URL}/api/contests/:contestId/teams/bulk`, () => {
    return HttpResponse.json(mockContestBulkAddTeamsError, { status: 400 });
  }),
  http.get(`${API_BASE_URL}/api/admin/contests/:contestId/submissions`, ({ params }) => {
    return HttpResponse.json(getMockSubmissionStatuses(Number(params.contestId)));
  }),
];
