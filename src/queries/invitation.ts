import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { listInvitations, invitationAssignment, invitationSummary } from '@apis/invitation';
import type { InvitationFilters } from '@dto/invitationDto';
export const invitationKey = ['admin', 'invitations'] as const;
const defaults = { gcTime: 0, retry: false } as const;

export const listOption = (params: InvitationFilters) =>
  queryOptions({
    ...defaults,
    queryKey: [...invitationKey, 'list', params],
    queryFn: ({ signal }) => listInvitations(params, signal),
    refetchInterval: (query) =>
      params.status === 'EXPIRED' || query.state.data?.content.some((row) => row.status === 'PENDING') ? 60_000 : false,
  });
export const summaryOption = (contestId?: number) =>
  queryOptions({
    ...defaults,
    queryKey: [...invitationKey, 'summary', contestId],
    queryFn: ({ signal }) => invitationSummary(contestId, signal),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => (query.state.data?.pending ? 60_000 : false),
  });
export const assignmentOption = (id: number) =>
  queryOptions({
    ...defaults,
    queryKey: [...invitationKey, id, 'assignment'],
    queryFn: ({ signal }) => invitationAssignment(id, signal),
  });
