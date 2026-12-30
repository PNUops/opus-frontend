import TeamCard from '@pages/contest/TeamCard';
import { TeamCardGridSkeleton } from './TeamCardSkeleton';
import { TeamListItemResponseDto } from '@dto/teams/teamListDto';

import { useIsVoteTerm } from '@hooks/useVoteTerm';
import { useParams } from 'react-router-dom';

interface Props {
  teams?: TeamListItemResponseDto[];
  isLoading: boolean;
  isError: boolean;
  filtered?: boolean;
}

const TeamCardGrid = ({ teams, isLoading, isError, filtered }: Props) => {
  const { contestId } = useParams();
  const contestIdNumber = contestId ? Number(contestId) : 1;
  const { isVoteTerm } = useIsVoteTerm(isNaN(contestIdNumber) ? 1 : contestIdNumber);

  if (isLoading) return <TeamCardGridSkeleton />;
  if (isError) return <p role="alert">프로젝트 목록을 불러오지 못했어요.</p>;
  if (!teams?.length)
    return <p role="status">{filtered ? '이 분과에 등록된 프로젝트가 없어요.' : '아직 등록된 프로젝트가 없어요.'}</p>;

  return (
    <section className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 md:gap-6 lg:grid-cols-4 lg:gap-7 xl:gap-8">
      {teams?.map((team) => (
        <TeamCard
          key={team.teamId}
          contestId={contestIdNumber}
          teamId={team.teamId}
          teamName={team.teamName}
          projectName={team.projectName}
          isLiked={team.isLiked}
          isVoted={team.isVoted}
          awards={team.awards}
          isVoteTerm={isVoteTerm}
        />
      ))}
    </section>
  );
};

export default TeamCardGrid;
