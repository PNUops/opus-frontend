import { useMemo } from 'react';
import { AlignJustify, CircleCheck, Clock } from 'lucide-react';
import { SummaryFilterCard } from '@components/ui/summary-filter-card';
import { isCompletedSubmission, isMissingSubmission, type SubmissionStatusFilter } from '@constants/submission';
import type { SubmissionStatusResponseDto } from '@dto/submissionDto';

interface Props {
  loading: boolean;
  submissions: SubmissionStatusResponseDto[];
  value: SubmissionStatusFilter;
  onChange: (value: SubmissionStatusFilter) => void;
}

const summarize = (submissions: SubmissionStatusResponseDto[]) => {
  const teams = new Set<number>();
  const missingTeams = new Set<number>();
  let submitted = 0;
  let late = 0;
  let missing = 0;

  for (const { teamId, status } of submissions) {
    teams.add(teamId);
    if (status === 'SUBMITTED') submitted++;
    if (status === 'LATE') late++;
    if (isMissingSubmission(status)) {
      missing++;
      missingTeams.add(teamId);
    }
  }

  return { submitted, late, missing, teamCount: teams.size, missingTeamCount: missingTeams.size };
};

export const SubmissionStatusSummary = ({ submissions, value, onChange, loading }: Props) => {
  const stats = useMemo(() => summarize(submissions), [submissions]);
  const selected = isMissingSubmission(value) ? 'MISSING' : value;
  const cards = [
    {
      filter: '',
      label: '전체 제출 대상',
      count: submissions.length,
      description: `대상 ${stats.teamCount.toLocaleString()}팀`,
      icon: AlignJustify,
      tone: 'blue',
    },
    {
      filter: 'SUBMITTED',
      label: '정시 제출',
      count: stats.submitted,
      description: '마감 시각까지 제출',
      icon: CircleCheck,
      tone: 'green',
    },
    {
      filter: 'LATE',
      label: '지각 제출',
      count: stats.late,
      description: '마감 시각 이후 제출',
      icon: Clock,
      tone: 'blue',
    },
    {
      filter: 'MISSING',
      label: '미제출',
      count: stats.missing,
      description: `미제출 항목이 있는 팀 ${stats.missingTeamCount.toLocaleString()}팀`,
      icon: Clock,
      tone: 'amber',
    },
  ] as const;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">대회 전체 제출 현황</h2>
        <p className="text-xs text-neutral-600">아래 필터는 목록에만 적용</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ filter, ...card }) => (
          <SummaryFilterCard
            key={filter}
            {...card}
            loading={loading}
            description={loading ? undefined : card.description}
            selected={selected === filter || (selected === 'COMPLETED' && isCompletedSubmission(filter))}
            onClick={() => onChange(filter)}
          />
        ))}
      </div>
    </section>
  );
};
