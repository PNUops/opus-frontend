import { useQuery } from '@tanstack/react-query';

import { contestsOption } from '@queries/contest';
import Menu from '@components/Menu';
import type { SelectOption } from '@components/ui/select';

interface ContestMenuProps {
  value: number | null;
  onChange: (id: number) => void;
}

const ContestMenu = ({ value, onChange }: ContestMenuProps) => {
  const { data: contests, isLoading, isError } = useQuery(contestsOption());

  const options: SelectOption<number>[] = (contests ?? []).map((contest) => ({
    value: contest.contestId,
    label: contest.contestName,
  }));

  return (
    <Menu<number>
      options={options}
      value={value}
      onChange={onChange}
      placeholder="대회를 선택해주세요."
      loading={isLoading}
      error={isError ? '데이터를 가져오지 못했습니다.' : undefined}
      emptyMessage="다시 시도해주세요."
    />
  );
};

export default ContestMenu;
