import { queryOptions, type QueryClient } from '@tanstack/react-query';
import { getMembers, getMemberSummary, getMemberWithdrawal } from '@apis/admin/member';
import type { MemberListParams } from '@dto/admin/memberDto';

export const MEMBER_QUERY_KEY = ['admin', 'members'] as const;
const memberQueryDefaults = { gcTime: 0, retry: false } as const;

export const membersOption = (params: MemberListParams) =>
  queryOptions({
    ...memberQueryDefaults,
    queryKey: [...MEMBER_QUERY_KEY, 'list', params],
    queryFn: ({ signal }) => getMembers(params, signal),
  });

export const memberSummaryOption = () =>
  queryOptions({
    ...memberQueryDefaults,
    queryKey: [...MEMBER_QUERY_KEY, 'summary'],
    queryFn: ({ signal }) => getMemberSummary(signal),
  });

export const memberWithdrawalOption = (memberId: number) =>
  queryOptions({
    ...memberQueryDefaults,
    queryKey: [...MEMBER_QUERY_KEY, 'withdrawal', memberId],
    queryFn: ({ signal }) => getMemberWithdrawal(memberId, signal),
  });

export const invalidateMemberQueries = async (client: QueryClient) => {
  await Promise.all([
    client.invalidateQueries({ queryKey: MEMBER_QUERY_KEY }),
    client.invalidateQueries({ queryKey: ['adminMemberSearch'] }),
    client.invalidateQueries({ queryKey: ['contestStaff'] }),
    client.invalidateQueries({ queryKey: ['contestTeams'] }),
    client.invalidateQueries({ queryKey: ['teams'] }),
    client.invalidateQueries({ queryKey: ['teamDetail'] }),
    client.invalidateQueries({ queryKey: ['advisorActivity'] }),
  ]);
};
