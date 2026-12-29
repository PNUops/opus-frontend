import { http, HttpResponse } from 'msw';
import type { MemberDto, MemberSummaryDto } from '../../../../../src/types/DTO/admin/memberDto';

const members: MemberDto[] = ['Alice', 'Bob'].map((name, i) => ({
  name,
  memberId: i + 10,
  studentId: String(20260000 + i),
  email: name.toLowerCase() + '@example.com',
  roles: name === 'Bob' ? ['ROLE_학생', 'ROLE_관리자'] : ['ROLE_학생'],
  status: 'ACTIVE',
  createdAt: '2026-01-01T09:00:00',
}));

members.push({
  memberId: 12,
  name: '탈퇴 회원',
  studentId: null,
  email: 'withdrawn@example.com',
  roles: [],
  status: 'WITHDRAWN',
  createdAt: '',
});

export const handlers = [
  http.get('/api/admin/members/summary', () =>
    HttpResponse.json<MemberSummaryDto>({
      activeCount: members.filter((member) => member.status === 'ACTIVE').length,
      withdrawnCount: members.filter((member) => member.status === 'WITHDRAWN').length,
    }),
  ),
  http.get('/api/admin/members', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const content = members.filter(
      (member) =>
        member.name.includes(params.get('keyword') ?? '') &&
        (!params.has('status') || member.status === params.get('status')) &&
        (!params.has('roleType') || member.roles.some((role) => role === params.get('roleType'))),
    );
    return HttpResponse.json({
      content,
      totalElements: content.length,
      totalPages: content.length ? 1 : 0,
      number: 0,
      size: 20,
    });
  }),
];
