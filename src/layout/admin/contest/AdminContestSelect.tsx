import { useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { contestsOption } from '@queries/contest';

const AdminContestSelect = ({
  contestId,
  onOpen,
  appearance = 'sidebar',
}: {
  contestId: number;
  onOpen?: () => void;
  appearance?: 'sidebar' | 'navigation';
}) => {
  const { data: contests } = useSuspenseQuery(contestsOption());
  const navigate = useNavigate();
  if (!contests.some((contest) => contest.contestId === contestId)) return null;

  return (
    <Select
      value={String(contestId)}
      onOpenChange={(open) => {
        if (open) onOpen?.();
      }}
      onValueChange={(nextId) => {
        navigate(`/admin/contest/${nextId}`, { replace: true });
      }}
    >
      <SelectTrigger
        aria-label="관리할 대회"
        className={
          appearance === 'sidebar'
            ? 'border-lightGray min-h-11 w-full rounded-none border-0 border-b bg-transparent px-0 py-0 text-[15px] font-normal text-gray-900 shadow-none focus:ring-0 focus:ring-offset-0 focus:outline-none lg:min-h-10'
            : 'w-full min-w-0'
        }
        iconClassName={appearance === 'sidebar' ? 'stroke-mainBlue h-4 w-4 opacity-100' : undefined}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="border-lightGray bg-white">
        {contests.map((contest) => (
          <SelectItem key={contest.contestId} value={String(contest.contestId)}>
            {contest.contestName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default AdminContestSelect;
