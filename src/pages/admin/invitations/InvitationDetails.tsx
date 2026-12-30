import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { Button } from '@components/ui/button';
import { assignmentOption } from '@queries/invitation';
import { InvitationRecipientCard } from './InvitationRecipientCard';

export const InvitationAssignment = ({ id }: { id: number }) => {
  const query = useQuery(assignmentOption(id));
  const data = query.data;
  return (
    <AdminQueryState query={query} label="배정 상세">
      {data && (
        <div className="grid min-w-0 gap-5">
          <InvitationRecipientCard recipient={data} status="ACCEPTED" />
          <section className="grid min-w-0 gap-2" aria-label="외부멘토 담당 팀">
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              <Users size={16} aria-hidden /> 담당 팀
              {data.contestMemberId !== null && <span className="text-mainBlue">{data.teams.length}</span>}
            </h4>
            {data.contestMemberId === null || data.teams.length === 0 ? (
              <p className="bg-whiteGray rounded-lg px-4 py-3 text-sm leading-6 text-neutral-600">
                {data.contestMemberId === null
                  ? '대회 배정이 해제되었습니다.'
                  : '대회에 참여 중이며 담당 팀은 없습니다.'}
              </p>
            ) : (
              <ul className="divide-lightGray border-lightGray divide-y rounded-lg border px-4">
                {data.teams.map((team) => (
                  <li key={team.teamId} className="grid gap-1 py-3 text-sm [overflow-wrap:anywhere]">
                    <strong className="font-medium">{team.teamName}</strong>
                    {team.projectName && <span className="text-neutral-600">{team.projectName}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <Button asChild variant="outline" className="text-mainBlue min-h-11 justify-self-end">
            <Link to={'/admin/contest/' + data.contestId + '/roles'}>
              대회 멘토 배정 관리 <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      )}
    </AdminQueryState>
  );
};
