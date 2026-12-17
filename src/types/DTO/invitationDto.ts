import type { PaginationResponseDto } from './commonDto';
export type InvitationStatus = 'PENDING' | 'EXPIRED' | 'ACCEPTED' | 'CANCELED';
export type LinkStatus = 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELED' | 'REPLACED';
export interface InvitationFilters {
  keyword?: string;
  status?: InvitationStatus;
  contestId?: number;
  page: number;
  size: number;
}
export interface InvitationRequest {
  contestId: number;
  name: string;
  email: string;
}
export interface IssuedInvitation {
  invitationId: number;
  token: string;
  expiresAt: string;
}
export interface InvitationRow extends InvitationRequest {
  invitationId: number;
  contestName: string;
  role: 'ROLE_외부멘토';
  status: InvitationStatus;
  issuedAt: string;
  expiresAt: string | null;
  processedAt: string | null;
  serverTime: string;
}
export type InvitationPage = PaginationResponseDto<InvitationRow>;
export interface InvitationSummary {
  total: number;
  pending: number;
  accepted: number;
  expired: number;
  canceled: number;
}
export interface InvitationEvent {
  type: 'ISSUED' | 'REISSUED' | 'EXPIRED' | 'ACCEPTED' | 'CANCELED';
  occurredAt: string;
  processorId: number | null;
  processorName: string | null;
}
export interface InvitationAssignment extends InvitationRequest {
  invitationId: number;
  memberId: number;
  contestMemberId: number | null;
  contestName: string;
  role: 'ROLE_외부멘토';
  teams: { teamId: number; teamName: string; projectName: string | null }[];
}
export interface InvitationLinkDto {
  status: LinkStatus;
  email?: string | null;
  contestName?: string | null;
  role?: 'ROLE_외부멘토' | null;
  expiresAt?: string | null;
  serverTime?: string | null;
}
