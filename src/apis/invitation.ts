import apiClient from './apiClient';
import type {
  InvitationFilters,
  InvitationRequest,
  IssuedInvitation,
  InvitationPage,
  InvitationSummary,
  InvitationEvent,
  InvitationAssignment,
  InvitationLinkDto,
} from '@dto/invitationDto';
import type { SignInResponseDto } from '@dto/signInDto';

const adminInvitationPath = '/admin/invitations';

export const listInvitations = async (params: InvitationFilters, signal: AbortSignal) =>
  (await apiClient.get<InvitationPage>(adminInvitationPath, { params, signal })).data;

export const invitationSummary = async (contestId: number | undefined, signal: AbortSignal) =>
  (await apiClient.get<InvitationSummary>(adminInvitationPath + '/summary', { params: { contestId }, signal })).data;

export const invitationHistory = async (id: number, signal: AbortSignal) =>
  (await apiClient.get<InvitationEvent[]>(adminInvitationPath + '/' + id + '/histories', { signal })).data;

export const invitationAssignment = async (id: number, signal: AbortSignal) =>
  (await apiClient.get<InvitationAssignment>(adminInvitationPath + '/' + id + '/assignment', { signal })).data;

export const issueInvitation = async (request: InvitationRequest) =>
  (await apiClient.post<IssuedInvitation>(adminInvitationPath, { ...request, role: 'ROLE_외부멘토' })).data;

export const reissueInvitation = async (id: number) =>
  (await apiClient.post<IssuedInvitation>(adminInvitationPath + '/' + id + '/reissue')).data;

export const cancelInvitation = async (id: number) => {
  await apiClient.patch(adminInvitationPath + '/' + id + '/cancel');
};

export const getInvitationLink = async (token: string, signal: AbortSignal) => {
  const { data } = await apiClient.get<InvitationLinkDto>('/invitations/' + encodeURIComponent(token), { signal });
  return data.status === 'PENDING' ? data : { status: data.status };
};

export const acceptInvitation = async (token: string) =>
  (await apiClient.post<SignInResponseDto>('/invitations/' + encodeURIComponent(token) + '/accept')).data;
