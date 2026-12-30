import { useQuery } from '@tanstack/react-query';

import { getContestTracks } from '@apis/track';
import Menu from '@components/Menu';
import type { SelectOption } from '@components/ui/select';
import { ContestTrackDto } from '@dto/contestsDto';

interface CategoryMenuProps {
  contestId: number | null;
  value: number | null;
  onChange: (id: number | null) => void;
  canClear: boolean;
}

const CategoryMenu = ({ contestId, value, onChange, canClear }: CategoryMenuProps) => {
  const {
    data: tracks,
    isLoading,
    isError,
  } = useQuery<ContestTrackDto[]>({
    queryKey: ['tracks', contestId],
    queryFn: async () => {
      if (contestId === null) return [];
      return getContestTracks(contestId);
    },
    enabled: contestId !== null,
  });

  const options: SelectOption<number | ''>[] = (tracks ?? []).map((track) => ({
    value: track.trackId,
    label: track.trackName,
  }));

  if (canClear && options.length > 0) {
    options.unshift({ value: '', label: '분과 없음' });
  }

  return (
    <Menu<number | ''>
      options={options}
      value={value ?? ''}
      onChange={(id) => onChange(id === '' ? null : id)}
      placeholder="분과를 선택해주세요."
      loading={isLoading}
      error={isError ? '데이터를 가져오지 못했습니다.' : undefined}
      emptyMessage={contestId === null ? '대회를 먼저 선택해주세요.' : '등록된 분과가 없어요.'}
    />
  );
};

export default CategoryMenu;
