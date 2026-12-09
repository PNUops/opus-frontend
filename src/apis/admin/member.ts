import apiClient from '../apiClient';
import type {
  BaseMemberRole,
  MemberListParams,
  MemberListResponseDto,
  MemberRolesRequest,
  MemberSearchResponseDto,
  MemberSummaryDto,
  MemberWithdrawalDto,
  MemberWithdrawalRequest,
  RoleChangeBlockersDto,
  SearchAdminMembersParams,
} from '@dto/admin/memberDto';

export const searchAdminMembers = async (params: SearchAdminMembersParams): Promise<MemberSearchResponseDto> =>
  (await apiClient.get<MemberSearchResponseDto>('/admin/members/search', { params })).data;

export const getMembers = async (params: MemberListParams, signal?: AbortSignal): Promise<MemberListResponseDto> =>
  (await apiClient.get<MemberListResponseDto>('/admin/members', { params, signal })).data;

export const getMemberSummary = async (signal?: AbortSignal): Promise<MemberSummaryDto> =>
  (await apiClient.get<MemberSummaryDto>('/admin/members/summary', { signal })).data;

export const getMemberWithdrawal = async (memberId: number, signal?: AbortSignal): Promise<MemberWithdrawalDto> =>
  (await apiClient.get<MemberWithdrawalDto>(`/admin/members/${memberId}/withdrawal`, { signal })).data;

export const getRoleChangeBlockers = async (
  memberId: number,
  roles: BaseMemberRole[],
): Promise<RoleChangeBlockersDto> =>
  (
    await apiClient.get<RoleChangeBlockersDto>(`/admin/members/${memberId}/role-change-blockers`, {
      params: { roles },
      paramsSerializer: { indexes: null },
    })
  ).data;

export const changeMemberRoles = async (memberId: number, request: MemberRolesRequest): Promise<void> => {
  await apiClient.put(`/admin/members/${memberId}/roles`, request);
};

export const changeAdminPermission = async (memberId: number, isAdmin: boolean): Promise<void> => {
  await apiClient.patch(`/admin/members/${memberId}/admin-permission`, { isAdmin });
};

export const deleteMember = async (memberId: number, request: MemberWithdrawalRequest): Promise<void> => {
  await apiClient.delete(`/admin/members/${memberId}`, { data: request });
};
