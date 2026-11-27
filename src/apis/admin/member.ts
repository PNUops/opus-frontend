import apiClient from '../apiClient';
import type { SearchAdminMembersParams, SearchAdminMembersResponseDto } from '@dto/admin/memberDto';

export const deleteMember = async (memberId: number) => {
  const res = await apiClient.delete(`/admin/members/${memberId}`);
  return res.data;
};

export const searchAdminMembers = async ({
  keyword,
  roleType,
}: SearchAdminMembersParams): Promise<SearchAdminMembersResponseDto> => {
  const res = await apiClient.get<SearchAdminMembersResponseDto>('/admin/members/search', {
    params: {
      keyword,
      roleType,
    },
  });

  return res.data;
};
