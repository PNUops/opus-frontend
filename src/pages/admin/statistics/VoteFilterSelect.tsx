import { OptionSelect } from '@components/ui/select';
import type { VoteReportRankingDto } from '@dto/voteReportDto';

interface VoteFilterSelectProps {
  selectedFilter: string;
  onChange: (value: string) => void;
  rankings: VoteReportRankingDto[];
}

const VoteFilterSelect = ({ selectedFilter, onChange, rankings }: VoteFilterSelectProps) => {
  const tracks = Array.from(new Set(rankings.map((r) => r.trackName)));
  return (
    <OptionSelect
      aria-label="순위 보기"
      className="max-w-64 gap-3"
      value={selectedFilter}
      onChange={onChange}
      options={[
        { value: 'all', label: '전체' },
        { value: 'grouped', label: '분과별 묶어보기' },
        ...tracks.map((track) => ({ value: `track:${JSON.stringify(track)}`, label: track ?? '분과 미지정' })),
      ]}
    />
  );
};

export default VoteFilterSelect;
