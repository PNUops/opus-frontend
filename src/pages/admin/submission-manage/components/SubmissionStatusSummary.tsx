import { useMemo } from 'react';
import { AlignJustify, CircleCheck, Clock } from 'lucide-react';
import { Button } from '@components/ui/button';
import { cn } from '@components/lib/utils';
import { isCompletedSubmission, isMissingSubmission, type SubmissionStatusFilter } from '@constants/submission';
import type { SubmissionStatusResponseDto } from '@dto/submissionDto';

interface Props {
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

export const SubmissionStatusSummary = ({ submissions, value, onChange }: Props) => {
  const stats = useMemo(() => summarize(submissions), [submissions]);
  const selected = isMissingSubmission(value) ? 'MISSING' : value;
  const cards = [
    {
      filter: '',
      label: '전체 제출 대상',
      count: submissions.length,
      description: `대상 ${stats.teamCount.toLocaleString()}팀`,
      icon: AlignJustify,
      iconClass: 'bg-blue-50 text-mainBlue',
    },
    {
      filter: 'SUBMITTED',
      label: '정시 제출',
      count: stats.submitted,
      description: '마감 시각까지 제출',
      icon: CircleCheck,
      iconClass: 'bg-subGreen text-mainGreen',
    },
    {
      filter: 'LATE',
      label: '지각 제출',
      count: stats.late,
      description: '마감 시각 이후 제출',
      icon: Clock,
      iconClass: 'bg-blue-50 text-mainBlue',
    },
    {
      filter: 'MISSING',
      label: '미제출',
      count: stats.missing,
      description: `미제출 항목이 있는 팀 ${stats.missingTeamCount.toLocaleString()}팀`,
      icon: Clock,
      iconClass: 'bg-yellow-50 text-yellow-700',
    },
  ] as const;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold">대회 전체 제출 현황</h2>
        <p className="text-xs text-neutral-600">아래 필터는 목록에만 적용</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ filter, label, count, description, icon: Icon, iconClass }) => (
          <Button
            key={filter}
            type="button"
            variant="ghost"
            aria-pressed={selected === filter || (selected === 'COMPLETED' && isCompletedSubmission(filter))}
            onClick={() => onChange(filter)}
            className="border-lightGray hover:border-mainBlue/50 aria-pressed:border-mainBlue grid h-auto min-w-0 grid-cols-[1fr_auto] justify-items-start gap-1 rounded-xl border p-3 text-left break-keep whitespace-normal hover:bg-blue-50/50 aria-pressed:bg-blue-50 sm:p-4"
          >
            <span className="col-span-2 text-neutral-600">{label}</span>
            <span className="text-darkGray text-xl font-bold sm:text-2xl">{count.toLocaleString()}건</span>
            <span className={cn('flex size-7 items-center justify-center rounded-full sm:size-9', iconClass)}>
              <Icon aria-hidden />
            </span>
            <span className="col-span-2 text-xs text-neutral-600">{description}</span>
          </Button>
        ))}
      </div>
    </section>
  );
};
