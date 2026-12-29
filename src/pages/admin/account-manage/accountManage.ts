import type {
  BaseMemberRole,
  MemberDto,
  MemberListParams,
  MemberRole,
  MemberStatus,
  RoleChangeBlockersDto,
  WithdrawalReason,
} from '@dto/admin/memberDto';

export interface AccountFilters {
  search: string;
  role: MemberRole | '';
  status: MemberStatus | '';
}
export const INITIAL_ACCOUNT_FILTERS: AccountFilters = { search: '', role: '', status: '' };
export const ACCOUNT_ROLE_LABEL: Record<MemberRole, string> = {
  ROLE_학생: '학생',
  ROLE_교수: '교수',
  ROLE_직원: '직원',
  ROLE_외부멘토: '외부멘토',
  ROLE_관리자: '관리자',
};
export const BASE_ROLE_OPTIONS: { value: BaseMemberRole; label: string }[] = [
  { value: 'ROLE_학생', label: '학생' },
  { value: 'ROLE_교수', label: '교수' },
  { value: 'ROLE_직원', label: '직원' },
  { value: 'ROLE_외부멘토', label: '외부멘토' },
];
export const ACCOUNT_ROLE_OPTIONS: { value: MemberRole | ''; label: string }[] = [
  { value: '', label: 'OPUS 역할 전체' },
  ...BASE_ROLE_OPTIONS,
  { value: 'ROLE_관리자', label: '관리자' },
];
export const ACCOUNT_STATUS_OPTIONS: { value: MemberStatus | ''; label: string }[] = [
  { value: '', label: '계정 상태 전체' },
  { value: 'ACTIVE', label: '활성' },
  { value: 'WITHDRAWN', label: '탈퇴' },
];
export const WITHDRAWAL_REASON_LABEL: Record<WithdrawalReason, string> = {
  USER_REQUEST: '회원 요청',
  DUPLICATE_ACCOUNT: '중복 계정',
  FRAUDULENT_USE: '부정 이용',
  OPERATIONAL_CLEANUP: '운영 정리',
  ETC: '기타',
};
export const getMemberListParams = (filters: AccountFilters, page: number): MemberListParams => ({
  keyword: filters.search.trim() || undefined,
  roleType: filters.status === 'WITHDRAWN' ? undefined : filters.role || undefined,
  status: filters.status || undefined,
  page: Math.max(0, page - 1),
  size: 20,
});
export const getBaseRoles = (member: Pick<MemberDto, 'roles'>): BaseMemberRole[] =>
  member.roles.filter((role): role is BaseMemberRole => role !== 'ROLE_관리자');
export const sameRoles = (a: readonly string[], b: readonly string[]) =>
  new Set(a).size === new Set(b).size && a.every((role) => b.includes(role));
export const hasBlockers = (data: RoleChangeBlockersDto) => data.teams.length > 0 || data.staffAssignments.length > 0;
// API에 배정 버전이 없어 확인 직전 다시 조회한 목록과 비교합니다.
export const blockerSignature = (data: RoleChangeBlockersDto) =>
  JSON.stringify({
    teams: [...data.teams].sort((a, b) => a.contestId - b.contestId || a.teamId - b.teamId),
    staffAssignments: data.staffAssignments
      .map((staff) => ({ ...staff, teams: [...staff.teams].sort((a, b) => a.teamId - b.teamId) }))
      .sort((a, b) => a.contestMemberId - b.contestMemberId),
  });
export const maskStudentId = (value: string | null) => {
  if (!value?.trim()) return null;
  if (value.includes('*')) return value;
  if (value.length <= 6) return '*'.repeat(value.length);
  return `${value.slice(0, 4)}${'*'.repeat(value.length - 6)}${value.slice(-2)}`;
};
export const getAccountRestriction = (member: MemberDto, currentUserId: number | undefined) => {
  if (currentUserId === undefined) return '로그인 정보를 확인할 수 없습니다. 다시 로그인해 주세요.';
  if (member.memberId === currentUserId) return '본인 계정의 역할·관리자 권한 변경과 탈퇴는 할 수 없습니다.';
  if (member.status === 'WITHDRAWN') return '이미 탈퇴한 회원입니다.';
  return null;
};
export const canRevokeAdmin = (member: MemberDto) => getBaseRoles(member).length > 0;
export const isValidWithdrawal = (reason: WithdrawalReason | '', detail: string) =>
  !!reason && detail.length <= 500 && (reason !== 'ETC' || !!detail.trim());
