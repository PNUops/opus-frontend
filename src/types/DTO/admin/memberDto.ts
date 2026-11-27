import type { MemberType } from 'types/MemberType';

export interface SearchAdminMembersParams {
  keyword: string;
  roleType?: MemberType;
}

export interface AdminMemberSearchResultDto {
  memberId: number;
  name: string;
  email: string;
  roleType: MemberType;
}

export type SearchAdminMembersResponseDto = AdminMemberSearchResultDto[];
