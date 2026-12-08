import type { MemberType } from 'types/MemberType';
import type { PaginationResponseDto } from '@dto/commonDto';

export type MemberRole = Extract<MemberType, 'ROLE_학생' | 'ROLE_교수' | 'ROLE_직원' | 'ROLE_외부멘토' | 'ROLE_관리자'>;
export type BaseMemberRole = Exclude<MemberRole, 'ROLE_관리자'>;
export type MemberStatus = 'ACTIVE' | 'WITHDRAWN';
export interface SearchAdminMembersParams {
  keyword: string;
  roleType?: MemberType;
}
export interface MemberListParams {
  keyword?: string;
  roleType?: MemberRole;
  status?: MemberStatus;
  page: number;
  size: number;
}
export interface MemberDto {
  memberId: number;
  name: string;
  studentId: string | null;
  email: string;
  roles: MemberRole[];
  status: MemberStatus;
  createdAt: string;
}

export type MemberSearchResponseDto = Pick<MemberDto, 'memberId' | 'name' | 'email' | 'roles'>[];
export interface MemberListResponseDto
  extends Pick<PaginationResponseDto<MemberDto>, 'content' | 'totalElements' | 'totalPages'> {
  number: number;
  size: number;
}
export interface MemberSummaryDto {
  activeCount: number;
  withdrawnCount: number;
}
export interface MemberRolesRequest {
  currentRoles: BaseMemberRole[];
  roles: BaseMemberRole[];
  releaseAssignments: boolean;
}
export interface RoleChangeBlockersDto {
  teams: {
    contestId: number;
    contestName: string;
    teamId: number;
    teamName: string;
    projectName: string | null;
    isLeader: boolean;
  }[];
  staffAssignments: {
    contestId: number;
    contestName: string;
    contestMemberId: number;
    teams: { teamId: number; teamName: string; projectName: string | null }[];
  }[];
}
export type WithdrawalReason = 'USER_REQUEST' | 'DUPLICATE_ACCOUNT' | 'FRAUDULENT_USE' | 'OPERATIONAL_CLEANUP' | 'ETC';
export interface MemberWithdrawalRequest {
  reason: WithdrawalReason;
  detail?: string;
}
export interface MemberWithdrawalDto extends Pick<MemberDto, 'memberId' | 'name' | 'studentId' | 'email'> {
  reason: WithdrawalReason | null;
  detail: string | null;
  withdrawnAt: string | null;
  processedBy: { memberId: number; name: string } | null;
}
