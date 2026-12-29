import type { ReactNode } from 'react';
import type { MemberDto } from '@dto/admin/memberDto';
import Tag from '@components/Tag';
import { maskStudentId } from '../accountManage';

export const AccountMemberSummary = ({
  member,
  children,
  showStudentId = false,
}: {
  member: MemberDto;
  children?: ReactNode;
  showStudentId?: boolean;
}) => (
  <div
    role="group"
    aria-label="회원 정보"
    className="bg-whiteGray flex min-w-0 flex-wrap items-center gap-4 rounded-lg px-4 py-3.5"
  >
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-3">
        <strong className="font-medium">{member.name}</strong>
        {member.status === 'WITHDRAWN' && <Tag className="bg-mainRed/10 text-mainRed">탈퇴</Tag>}
      </div>
      <p className="text-xs leading-5 break-all text-neutral-500">
        {[showStudentId && maskStudentId(member.studentId), member.email].filter(Boolean).join(' · ')}
      </p>
    </div>
    {children && <div className="border-lightGray flex min-w-0 flex-wrap gap-4 border-l pl-4">{children}</div>}
  </div>
);
