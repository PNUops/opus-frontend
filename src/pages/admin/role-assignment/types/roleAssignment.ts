import type { ContestStaff, ContestStaffMemberType, ContestStaffTeam } from '@dto/contestStaffDto';
import type { MemberDto } from '@dto/admin/memberDto';

export type RoleType = ContestStaffMemberType;

export type AssignedTeam = ContestStaffTeam;

export type RoleAssignment = ContestStaff;

export type AssignableTeam = AssignedTeam;

export type AssignableMember = Pick<MemberDto, 'memberId' | 'name' | 'email'>;

export interface RoleAssignmentFormValues {
  memberEmailQuery: string;
  teamIds: number[];
}
