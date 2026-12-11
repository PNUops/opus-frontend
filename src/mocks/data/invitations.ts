import { UnsecuredJWT } from 'jose';
import type { InvitationEvent, InvitationRequest, InvitationRow, LinkStatus } from '@dto/invitationDto';
import type { SignInResponseDto } from '@dto/signInDto';
import { mockSignInResponsesByEmail } from './sign-in';
import { mockContestsResponse } from './contest';

const storageKey = 'opus.mock.mentor-invitations.v1';
const lifetime = 48 * 60 * 60 * 1000;
const admin = mockSignInResponsesByEmail['admin@pusan.ac.kr'];
const mentor = mockSignInResponsesByEmail['mentor@pusan.ac.kr'];
type Closed = { at: number; memberId: number } & (
  | { type: 'ACCEPTED'; contestMemberId: number | null }
  | { type: 'CANCELED' }
);

export interface MockInvitation extends InvitationRequest {
  id: number;
  linkId: string;
  issues: { at: number; memberId: number }[];
  closed?: Closed;
}

function examples(now: number): MockInvitation[] {
  const day = lifetime / 2;
  return [
    {
      id: 1,
      linkId: 'demo',
      contestId: 2,
      name: '초대 예시 멘토',
      email: 'test@pusan.ac.kr',
      issues: [{ at: now - day, memberId: admin.memberId }],
    },
    {
      id: 2,
      linkId: 'accepted',
      contestId: 1,
      name: '수락한 멘토',
      email: 'mentor@pusan.ac.kr',
      issues: [{ at: now - 3 * day, memberId: admin.memberId }],
      closed: { type: 'ACCEPTED', at: now - 2 * day, memberId: mentor.memberId, contestMemberId: 2 },
    },
    {
      id: 3,
      linkId: 'expired',
      contestId: 3,
      name: '만료 예시 멘토',
      email: 'test@pusan.ac.kr',
      issues: [{ at: now - 3 * day, memberId: admin.memberId }],
    },
    {
      id: 4,
      linkId: 'released',
      contestId: 4,
      name: '배정 해제 예시 멘토',
      email: 'mentor@pusan.ac.kr',
      issues: [{ at: now - 4 * day, memberId: admin.memberId }],
      closed: { type: 'ACCEPTED', at: now - 3 * day, memberId: mentor.memberId, contestMemberId: null },
    },
  ];
}

// All tabs on the mock origin act on the same synthetic records, including through a login or reload.
export function withInvitations<T>(work: (items: MockInvitation[]) => T) {
  return navigator.locks.request(storageKey, () => {
    const saved = localStorage.getItem(storageKey);
    const items: MockInvitation[] = saved ? JSON.parse(saved) : examples(Date.now());
    const result = work(items);
    const next = JSON.stringify(items);
    if (next !== saved) localStorage.setItem(storageKey, next);
    return result;
  });
}

export const mockAccount = (id: number) =>
  Object.values(mockSignInResponsesByEmail).find((account) => account.memberId === id);
export const contestName = (id: number) => mockContestsResponse.find((c) => c.contestId === id)?.contestName;
export const lastIssuedAt = (item: MockInvitation) => item.issues[item.issues.length - 1].at;
export const expiresAt = (item: MockInvitation) => lastIssuedAt(item) + lifetime;
// API LocalDateTime in Korea, including on computers in a different time zone.
export const serverTime = (ms: number) => new Date(ms + 9 * 3600000).toISOString().slice(0, -1);

export const statusOf = (item: MockInvitation, now: number): InvitationRow['status'] =>
  item.closed?.type ?? (now >= expiresAt(item) ? 'EXPIRED' : 'PENDING');

export function invitationRow(item: MockInvitation, now: number): InvitationRow {
  return {
    invitationId: item.id,
    contestId: item.contestId,
    contestName: contestName(item.contestId)!,
    name: item.name,
    email: item.email,
    role: 'ROLE_외부멘토',
    status: statusOf(item, now),
    issuedAt: serverTime(lastIssuedAt(item)),
    expiresAt: item.closed ? null : serverTime(expiresAt(item)),
    processedAt: item.closed ? serverTime(item.closed.at) : null,
    serverTime: serverTime(now),
  };
}

export function issuedLink(item: MockInvitation) {
  return {
    invitationId: item.id,
    token: 'mock-' + item.linkId + '-' + item.issues.length,
    expiresAt: serverTime(expiresAt(item)),
  };
}

export function lookupLink(items: MockInvitation[], token: string, now: number) {
  const match = /^mock-([a-z0-9-]+)-([1-9]\d*)$/.exec(token);
  if (!match) return;
  const item = items.find((row) => row.linkId === match[1]);
  const revision = Number(match[2]);
  if (!item || revision > item.issues.length) return;
  const status: LinkStatus = !item.closed && revision < item.issues.length ? 'REPLACED' : statusOf(item, now);
  return { item, status };
}

export function historyOf(item: MockInvitation, now: number) {
  const events: InvitationEvent[] = [];
  function record(type: InvitationEvent['type'], at: number, memberId: number | null) {
    events.push({
      type,
      occurredAt: serverTime(at),
      processorId: memberId,
      processorName: memberId === null ? null : (mockAccount(memberId)?.name ?? null),
    });
  }
  item.issues.forEach((issue, index) => {
    record(index ? 'REISSUED' : 'ISSUED', issue.at, issue.memberId);
    const end = item.issues[index + 1]?.at ?? item.closed?.at ?? now;
    if (issue.at + lifetime <= end) record('EXPIRED', issue.at + lifetime, null);
  });
  if (item.closed) record(item.closed.type, item.closed.at, item.closed.memberId);
  return events.reverse();
}

export function mentorSession(account: SignInResponseDto): SignInResponseDto {
  const types = Array.from(new Set([...account.types, 'ROLE_외부멘토' as const]));
  const token = new UnsecuredJWT({ name: account.name, roles: types }).setSubject(String(account.memberId)).encode();
  return { ...account, types, token };
}

export function invitationSignIn(account: SignInResponseDto) {
  if (account.types.includes('ROLE_외부멘토') || !localStorage.getItem(storageKey)) return account;
  return withInvitations((items) =>
    items.some((item) => item.closed?.type === 'ACCEPTED' && item.closed.memberId === account.memberId)
      ? mentorSession(account)
      : account,
  );
}
