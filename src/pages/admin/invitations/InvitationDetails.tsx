import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { assignmentOption } from '@queries/invitation';

export const InvitationAssignment = ({ id }: { id: number }) => {
  const query = useQuery(assignmentOption(id));
  const data = query.data;
  return (
    <AdminQueryState query={query} label="배정 상세">
      {data && (
        <div className="grid gap-3">
          <p className="break-all">
            {data.name} · {data.email}
            <br />
            {data.contestName} · 외부멘토
          </p>
          {data.contestMemberId === null ? (
            <p>대회 배정이 해제되었습니다.</p>
          ) : data.teams.length === 0 ? (
            <p>대회에 참여 중이며 담당 팀은 없습니다.</p>
          ) : (
            <ul>
              {data.teams.map((team) => (
                <li key={team.teamId}>
                  {team.teamName} {team.projectName}
                </li>
              ))}
            </ul>
          )}
          <Link className="text-mainBlue underline" to={'/admin/contest/' + data.contestId + '/roles'}>
            대회 멘토 배정 관리
          </Link>
        </div>
      )}
    </AdminQueryState>
  );
};
