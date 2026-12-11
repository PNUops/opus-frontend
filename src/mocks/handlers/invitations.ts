import { http, HttpResponse, type JsonBodyType } from 'msw';
import { INVITATION_REISSUE_INTERVAL_MS } from '../../utils/invitation';
import { API_BASE_URL } from '../../constants/env';
import type { InvitationRequest, InvitationStatus, InvitationSummary } from '@dto/invitationDto';
import type { SignInResponseDto } from '@dto/signInDto';
import {
  contestName,
  expiresAt,
  historyOf,
  invitationRow,
  issuedLink,
  lastIssuedAt,
  lookupLink,
  mentorSession,
  mockAccount,
  serverTime,
  statusOf,
  withInvitations,
  type MockInvitation,
} from '../data/invitations';
import { mockSignInResponsesByEmail } from '../data/sign-in';

const base = API_BASE_URL + '/api';
const admin = base + '/admin/invitations';
const error = (status: number, message: string) => HttpResponse.json({ message }, { status });
const missing = () => error(404, '초대 정보를 찾을 수 없습니다.');
const statuses: Record<InvitationStatus, keyof Omit<InvitationSummary, 'total'>> = {
  PENDING: 'pending',
  EXPIRED: 'expired',
  ACCEPTED: 'accepted',
  CANCELED: 'canceled',
};

function signedIn(request: Request) {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  return Object.entries(mockSignInResponsesByEmail).find(
    ([, account]) => account.token === token || mentorSession(account).token === token,
  );
}

function asAdmin(
  request: Request,
  run: (items: MockInvitation[], actor: SignInResponseDto) => HttpResponse<JsonBodyType>,
) {
  const actor = signedIn(request)?.[1];
  if (!actor) return error(401, '로그인이 필요합니다.');
  if (!actor.types.includes('ROLE_관리자')) return error(403, '관리자 권한이 필요합니다.');
  return withInvitations((items) => run(items, actor));
}

function inContest(items: MockInvitation[], params: URLSearchParams) {
  const id = params.get('contestId');
  return items.filter((item) => contestName(item.contestId) && (!id || item.contestId === Number(id)));
}

const unavailable = {
  ACCEPTED: '이미 수락된 초대입니다.',
  CANCELED: '취소된 초대입니다.',
  EXPIRED: '만료된 초대 링크입니다.',
  REPLACED: '새로 발급된 초대 링크가 있습니다.',
};

export const invitationHandlers = [
  http.get(admin, ({ request }) =>
    asAdmin(request, (items) => {
      const params = new URL(request.url).searchParams;
      const now = Date.now();
      const keyword = params.get('keyword')?.trim().toLowerCase() ?? '';
      const status = params.get('status');
      const page = Number(params.get('page') ?? 0);
      const size = Number(params.get('size') ?? 20);
      if (status && !Object.hasOwn(statuses, status)) return error(400, '올바르지 않은 초대 상태입니다.');
      if (!Number.isSafeInteger(page) || page < 0 || !Number.isInteger(size) || size < 1 || size > 100)
        return error(400, '페이지 범위를 확인해 주세요.');
      const filtered = inContest(items, params)
        .filter(
          (item) =>
            (!status || statusOf(item, now) === status) &&
            (item.name.toLowerCase().includes(keyword) || item.email.includes(keyword)),
        )
        .sort((a, b) => lastIssuedAt(b) - lastIssuedAt(a) || b.id - a.id);
      const totalPages = Math.ceil(filtered.length / size);
      return HttpResponse.json({
        content: filtered.slice(page * size, (page + 1) * size).map((item) => invitationRow(item, now)),
        totalElements: filtered.length,
        totalPages,
        first: page === 0,
        last: page + 1 >= totalPages,
      });
    }),
  ),
  http.get(admin + '/summary', ({ request }) =>
    asAdmin(request, (items) => {
      const now = Date.now();
      const summary: InvitationSummary = { total: 0, pending: 0, accepted: 0, expired: 0, canceled: 0 };
      for (const item of inContest(items, new URL(request.url).searchParams)) {
        summary.total++;
        summary[statuses[statusOf(item, now)]]++;
      }
      return HttpResponse.json(summary);
    }),
  ),
  http.post(admin, async ({ request }) => {
    const body = (await request.json()) as InvitationRequest & { role: string };
    return asAdmin(request, (items, actor) => {
      const name = body.name?.trim();
      const email = body.email?.trim().toLowerCase();
      if (!contestName(body.contestId)) return error(404, '대회를 찾을 수 없습니다.');
      if (body.role !== 'ROLE_외부멘토' || !name || !email || !email.includes('@'))
        return error(400, '초대 정보를 확인해 주세요.');
      if (
        items.some(
          (item) => item.contestId === body.contestId && item.email === email && item.closed?.type !== 'CANCELED',
        )
      )
        return error(409, '이미 해당 대회에 초대된 이메일입니다.');
      const item: MockInvitation = {
        id: Math.max(0, ...items.map((row) => row.id)) + 1,
        linkId: crypto.randomUUID(),
        contestId: body.contestId,
        name,
        email,
        issues: [{ at: Date.now(), memberId: actor.memberId }],
      };
      items.push(item);
      return HttpResponse.json(issuedLink(item), { status: 201 });
    });
  }),
  http.post(admin + '/:id/reissue', ({ params, request }) =>
    asAdmin(request, (items, actor) => {
      const item = items.find((row) => row.id === Number(params.id));
      if (!item) return missing();
      if (item.closed) return error(409, unavailable[item.closed.type]);
      const now = Date.now();
      if (now - lastIssuedAt(item) < INVITATION_REISSUE_INTERVAL_MS) return error(429, '잠시 후 다시 시도해 주세요.');
      item.issues.push({ at: now, memberId: actor.memberId });
      return HttpResponse.json(issuedLink(item), { status: 201 });
    }),
  ),
  http.patch(admin + '/:id/cancel', ({ params, request }) =>
    asAdmin(request, (items, actor) => {
      const item = items.find((row) => row.id === Number(params.id));
      if (!item) return missing();
      const now = Date.now();
      const status = statusOf(item, now);
      if (status !== 'PENDING') return error(409, unavailable[status]);
      item.closed = { type: 'CANCELED', at: now, memberId: actor.memberId };
      return new HttpResponse<null>(null, { status: 204 });
    }),
  ),
  http.get(admin + '/:id/histories', ({ params, request }) =>
    asAdmin(request, (items) => {
      const item = items.find((row) => row.id === Number(params.id));
      return item ? HttpResponse.json(historyOf(item, Date.now())) : missing();
    }),
  ),
  http.get(admin + '/:id/assignment', ({ params, request }) =>
    asAdmin(request, (items) => {
      const item = items.find((row) => row.id === Number(params.id));
      if (!item) return missing();
      if (item.closed?.type !== 'ACCEPTED') return error(409, '수락되지 않은 초대입니다.');
      const member = mockAccount(item.closed.memberId)!;
      return HttpResponse.json({
        invitationId: item.id,
        memberId: member.memberId,
        name: member.name,
        email: item.email,
        role: 'ROLE_외부멘토',
        contestId: item.contestId,
        contestName: contestName(item.contestId),
        contestMemberId: item.closed.contestMemberId,
        teams: [],
      });
    }),
  ),
  http.get(base + '/invitations/:token', ({ params }) =>
    withInvitations((items) => {
      const now = Date.now();
      const link = lookupLink(items, String(params.token), now);
      if (!link) return missing();
      if (link.status !== 'PENDING') return HttpResponse.json({ status: link.status });
      const { item } = link;
      return HttpResponse.json({
        status: link.status,
        email: item.email,
        contestName: contestName(item.contestId),
        role: 'ROLE_외부멘토',
        expiresAt: serverTime(expiresAt(item)),
        serverTime: serverTime(now),
      });
    }),
  ),
  http.post(base + '/invitations/:token/accept', ({ params, request }) =>
    withInvitations((items) => {
      const account = signedIn(request);
      if (!account) return error(401, '로그인이 필요합니다.');
      const [email, member] = account;
      const now = Date.now();
      const link = lookupLink(items, String(params.token), now);
      if (!link) return missing();
      const { item, status } = link;
      if (status === 'ACCEPTED' && item.closed?.memberId === member.memberId)
        return HttpResponse.json(mentorSession(member));
      if (status !== 'PENDING') return error(409, unavailable[status]);
      if (item.email !== email) return error(403, '초대받은 이메일과 로그인한 계정의 이메일이 다릅니다.');
      if (member.types.includes('ROLE_직원')) return error(409, '직원 계정은 초대를 수락할 수 없습니다.');
      item.closed = { type: 'ACCEPTED', at: now, memberId: member.memberId, contestMemberId: item.id };
      return HttpResponse.json(mentorSession(member));
    }),
  ),
];
