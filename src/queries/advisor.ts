import { queryOptions, type QueryClient } from '@tanstack/react-query';

import { getAdvisorContests, getAdvisorProjects, getAdvisorTeamSubmissions, getMyAdvisorFeedback } from '@apis/advisor';

export const ADVISOR_ACTIVITY_QUERY_KEY = ['advisorActivity'] as const;

export const advisorContestsOption = () =>
  queryOptions({
    queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'contests'],
    queryFn: getAdvisorContests,
    staleTime: 3 * 60 * 1000,
  });

export const advisorProjectsOption = (contestId: number) =>
  queryOptions({
    queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'projects', contestId],
    queryFn: () => getAdvisorProjects(contestId),
    staleTime: 60 * 1000,
  });

export const advisorTeamSubmissionsOption = (contestId: number, teamId: number) =>
  queryOptions({
    queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'teamSubmissions', contestId, teamId],
    queryFn: () => getAdvisorTeamSubmissions(contestId, teamId),
    staleTime: 60 * 1000,
  });

export const advisorFeedbackOption = (contestId: number, teamId: number, submissionItemId: number) =>
  queryOptions({
    queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'feedback', contestId, teamId, submissionItemId],
    queryFn: () => getMyAdvisorFeedback(contestId, teamId, submissionItemId),
    staleTime: 60 * 1000,
  });

export const invalidateAdvisorActivityQueries = (
  queryClient: QueryClient,
  contestId: number,
  teamId?: number,
  submissionItemId?: number,
) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'contests'] }),
    queryClient.invalidateQueries({ queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'projects', contestId] }),
    teamId
      ? queryClient.invalidateQueries({
          queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'teamSubmissions', contestId, teamId],
        })
      : Promise.resolve(),
    submissionItemId
      ? queryClient.invalidateQueries({
          queryKey: [...ADVISOR_ACTIVITY_QUERY_KEY, 'feedback', contestId, teamId, submissionItemId],
        })
      : Promise.resolve(),
  ]);
