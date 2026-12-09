import type { MemberRoleType, TeamMemberRoleType } from 'types/MemberRoleType';

export interface SignInRequestDto {
  email: string;
  password: string;
}

export interface FindEmailRequestDto {
  studentId: string;
}

export interface FindEmailResponsetDto {
  email: string;
}

export interface SignInResponseDto {
  memberId: number;
  name: string;
  token: string;
  types: (MemberRoleType | TeamMemberRoleType)[];
}

export interface PasswordResetRequestDto {
  email: string;
  newPassword: string;
}
