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

export const contestsHandler = [
  http.get(`${API_BASE_URL}/api/contests`, () => {
    return HttpResponse.json(mockContestsResponse);
  }),
  http.get(`${API_BASE_URL}/api/contests/current`, () => {
    return HttpResponse.json(mockCurrentContestsResponse);
  }),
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
