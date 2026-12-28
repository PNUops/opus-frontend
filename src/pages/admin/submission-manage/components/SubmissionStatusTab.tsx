import Input from '@components/Input';
import { AdminResponsiveList } from '@components/admin/AdminResponsiveList';
import { AdminMobileFilters } from '@components/admin/AdminMobileFilters';
import { ReactNode, useMemo, useState } from 'react';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { Download, Eye, MessageSquare, RefreshCw, Search } from 'lucide-react';
import type { SubmissionFileResponseDto, SubmissionStatus, SubmissionStatusResponseDto } from '@dto/submissionDto';

import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import Pagination from '@components/Pagination';
import { Sheet, SheetContent, SheetTitle } from '@components/ui/sheet';
import { useToast } from '@hooks/useToast';
import { useContestIdOrRedirect } from '@hooks/useId';
import { cn } from '@components/lib/utils';
import { getFeedbackFileDownload, getSubmissionFileDownload, getSubmissionFilesDownload } from '@apis/submission';
import {
  mySubmissionsOption,
  submissionDetailOption,
  submissionFeedbacksOption,
  submissionStatusesOption,
} from '@queries/submission';
import { downloadFromResponse } from '@utils/download';
import { getApiErrorMessage } from '@utils/error';
import {
  isCompletedSubmission,
  isMissingSubmission,
  SUBMISSION_STATUS_FILTER_OPTIONS,
  type SubmissionStatusFilter,
} from '@constants/submission';

import { formatDateTime } from '../utils/format';
import { SubmissionStatusSummary } from './SubmissionStatusSummary';
import { SubmissionStatusBadge } from './SubmissionBadges';
import { SubmissionDetailDrawer } from './SubmissionDetailDrawer';
import { SubmissionFeedbackDrawer } from './SubmissionFeedbackDrawer';
import { Button } from '@components/ui/button';

const PAGE_SIZE = 10;

const matchesStatus = (status: SubmissionStatus, filter: SubmissionStatusFilter) => {
  if (filter === 'COMPLETED') return isCompletedSubmission(status);
  if (filter === 'MISSING') return isMissingSubmission(status);
  return filter === '' || status === filter;
};

const toNameOptions = (values: string[], label: string, menuLabel: string) => [
  { label, menuLabel, value: '' },
  ...[...new Set(values)].map((v) => ({ label: v, value: v })),
];

interface SubmissionStatusTabProps {
  /** 제출물 설정 탭에서 "제출 현황 보기"로 진입 시 초기 제출물 필터 (제출물 종류명) */
  initialTypeFilter?: string;
}

export const SubmissionStatusTab = ({ initialTypeFilter = '' }: SubmissionStatusTabProps) => {
  const toast = useToast();
  const contestId = useContestIdOrRedirect();
  const [typeFilter, setTypeFilter] = useState(initialTypeFilter);
  const [statusFilter, setStatusFilter] = useState<SubmissionStatusFilter>('');
  const [trackFilter, setTrackFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<SubmissionStatusResponseDto | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<SubmissionStatusResponseDto | null>(null);

  // 제출 현황 전체 목록 (필터·페이지네이션은 아래 State에서 처리)
  const { data: submissions } = useSuspenseQuery(submissionStatusesOption(contestId));

  // 제출 상세 조회 (상세보기 / 피드백 Drawer 공용)
  const { data: detailData } = useQuery(submissionDetailOption(contestId, detailTarget?.submissionId ?? 0));
  const { data: feedbackDetailData, isError: detailFailed } = useQuery(
    submissionDetailOption(contestId, feedbackTarget?.submissionId ?? 0),
  );
  const teamItems = useQuery({
    ...mySubmissionsOption(contestId, feedbackTarget?.teamId ?? 0),
    enabled: !!feedbackTarget,
  });
  const itemId = teamItems.data?.find((item) => item.submissionId === feedbackTarget?.submissionId)?.submissionItemId;
  const feedbackQuery = useQuery(submissionFeedbacksOption(contestId, feedbackTarget?.teamId ?? 0, itemId ?? 0));

  // 제출 파일 단건 다운로드
  const handleDownloadFile = async (submissionId: number, file: SubmissionFileResponseDto) => {
    try {
      const response = await getSubmissionFileDownload(contestId, submissionId, file.fileId);
      downloadFromResponse(response, file.fileName);
    } catch (error) {
      toast(getApiErrorMessage(error, '파일 다운로드에 실패했어요.'), 'error');
    }
  };

  // 제출물 파일 전체 다운로드 (zip)
  const handleDownloadSubmission = async (submission: SubmissionStatusResponseDto) => {
    if (submission.submissionId === null) return;
    try {
      const response = await getSubmissionFilesDownload(contestId, submission.submissionId);
      downloadFromResponse(response, `${submission.teamName}_${submission.submissionItemName}.zip`);
    } catch (error) {
      toast(getApiErrorMessage(error, '제출물 다운로드에 실패했어요.'), 'error');
    }
  };

  // 피드백 첨부파일 단건 다운로드
  const handleDownloadFeedbackFile = async (
    teamId: number,
    submissionItemId: number,
    feedbackId: number,
    file: SubmissionFileResponseDto,
  ) => {
    try {
      const response = await getFeedbackFileDownload(contestId, teamId, submissionItemId, feedbackId, file.fileId);
      downloadFromResponse(response, file.fileName);
    } catch (error) {
      toast(getApiErrorMessage(error, '파일 다운로드에 실패했어요.'), 'error');
    }
  };

  const typeOptions = useMemo(
    () =>
      toNameOptions(
        submissions.map((s) => s.submissionItemName),
        '제출 항목',
        '전체 항목',
      ),
    [submissions],
  );
  const trackOptions = useMemo(
    () =>
      toNameOptions(
        submissions.map((s) => s.trackName),
        '분과',
        '전체 분과',
      ),
    [submissions],
  );

  const filtered = useMemo(
    () =>
      submissions.filter(
        (s) =>
          (typeFilter === '' || s.submissionItemName === typeFilter) &&
          matchesStatus(s.status, statusFilter) &&
          (trackFilter === '' || s.trackName === trackFilter) &&
          (search === '' || s.teamName?.toLowerCase().includes(search.trim().toLowerCase())),
      ),
    [submissions, typeFilter, statusFilter, trackFilter, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetToFirstPage = () => setPage(1);

  const handleStatusChange = (value: SubmissionStatusFilter) => {
    setStatusFilter(value);
    resetToFirstPage();
  };

  const handleReset = () => {
    setTypeFilter('');
    handleStatusChange('');
    setTrackFilter('');
    setSearch('');
  };

  return (
    <div className="flex flex-col gap-5">
      <SubmissionStatusSummary submissions={submissions} value={statusFilter} onChange={handleStatusChange} />

      {/* 필터 */}
      <div className="flex flex-wrap items-center gap-2">
        <AdminMobileFilters
          title="제출 현황 필터"
          onReset={handleReset}
          fields={[
            {
              id: 'type',
              label: '제출 항목',
              value: typeFilter,
              options: typeOptions,
              onChange: (value) => {
                setTypeFilter(value);
                resetToFirstPage();
              },
            },
            {
              id: 'status',
              label: '제출 상태',
              value: statusFilter,
              options: SUBMISSION_STATUS_FILTER_OPTIONS,
              onChange: (value) => handleStatusChange(value as SubmissionStatusFilter),
            },
            {
              id: 'track',
              label: '분과',
              value: trackFilter,
              options: trackOptions,
              onChange: (value) => {
                setTrackFilter(value);
                resetToFirstPage();
              },
            },
          ]}
        >
          <AdminFilterSelect
            value={typeFilter}
            options={typeOptions}
            onChange={(v) => {
              setTypeFilter(v);
              resetToFirstPage();
            }}
          />
          <AdminFilterSelect<SubmissionStatusFilter>
            value={statusFilter}
            options={SUBMISSION_STATUS_FILTER_OPTIONS}
            onChange={handleStatusChange}
          />
          <AdminFilterSelect
            value={trackFilter}
            options={trackOptions}
            onChange={(v) => {
              setTrackFilter(v);
              resetToFirstPage();
            }}
          />
        </AdminMobileFilters>
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="text-midGray absolute top-1/2 left-3 -translate-y-1/2" />
          <Input
            compact
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetToFirstPage();
            }}
            placeholder="팀 이름으로 검색"
            aria-label="팀 이름으로 검색"
            className="w-full pl-9 text-sm"
          />
        </div>
        <Button
          variant="unstyled"
          onClick={handleReset}
          aria-label="필터 초기화"
          className="border-lightGray hover:bg-whiteGray hidden size-11 items-center justify-center rounded-md border text-neutral-600 sm:flex"
        >
          <RefreshCw size={16} />
        </Button>
      </div>

      {/* 리스트 */}
      <AdminResponsiveList
        label="제출 현황 목록"
        items={pagedRows}
        getKey={(submission) => `${submission.teamId}-${submission.submissionItemName}`}
        primaryKey="team"
        emptyText="제출 현황이 없어요."
        tableClassName="min-w-[900px]"
        columns={[
          { key: 'team', label: '팀 이름', render: (submission) => submission.teamName },
          { key: 'track', label: '분과', render: (submission) => submission.trackName },
          { key: 'item', label: '제출 항목', render: (submission) => submission.submissionItemName },
          {
            key: 'status',
            label: '제출 상태',
            render: (submission) => <SubmissionStatusBadge status={submission.status} />,
          },
          {
            key: 'first',
            label: '최초 제출일시',
            render: (submission) => formatDateTime(submission.firstSubmittedAt),
            className: 'whitespace-nowrap',
          },
          {
            key: 'last',
            label: '최근 수정일시',
            render: (submission) => formatDateTime(submission.lastModifiedAt),
            className: 'whitespace-nowrap',
          },
        ]}
        actions={(submission) => (
          <>
            <ActionIconButton
              label="상세보기"
              icon={<Eye size={16} />}
              disabled={submission.submissionId === null}
              onClick={() => setDetailTarget(submission)}
            />
            <ActionIconButton
              label="피드백"
              icon={<MessageSquare size={16} />}
              disabled={submission.submissionId === null}
              onClick={() => setFeedbackTarget(submission)}
            />
            <ActionIconButton
              label="다운로드"
              variant="solid"
              icon={<Download size={16} />}
              disabled={submission.submissionId === null}
              onClick={() => handleDownloadSubmission(submission)}
            />
          </>
        )}
      />

      {/* 하단 */}
      <div className="flex items-center justify-between">
        <p className="shrink-0 text-sm text-neutral-600">전체 {filtered.length.toLocaleString()}건</p>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* 상세보기 Drawer */}
      <Sheet open={detailTarget !== null} onOpenChange={(open) => !open && setDetailTarget(null)}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
          {detailTarget &&
            (detailData ? (
              <SubmissionDetailDrawer
                detail={detailData}
                onViewFeedbacks={() => {
                  setFeedbackTarget(detailTarget);
                  setDetailTarget(null);
                }}
                onDownloadFile={(file) => handleDownloadFile(detailTarget.submissionId ?? 0, file)}
              />
            ) : (
              <DrawerLoading />
            ))}
        </SheetContent>
      </Sheet>

      {/* 피드백 Drawer */}
      <Sheet open={feedbackTarget !== null} onOpenChange={(open) => !open && setFeedbackTarget(null)}>
        <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
          {feedbackTarget &&
            (detailFailed || teamItems.isError || feedbackQuery.isError || (teamItems.isSuccess && !itemId) ? (
              <p role="alert">피드백을 불러오지 못했어요.</p>
            ) : feedbackDetailData && itemId && feedbackQuery.isSuccess ? (
              <SubmissionFeedbackDrawer
                detail={feedbackDetailData}
                feedbacks={feedbackQuery.data ?? []}
                onDownloadFile={(feedbackId, file) =>
                  handleDownloadFeedbackFile(feedbackTarget.teamId, itemId, feedbackId, file)
                }
              />
            ) : (
              <DrawerLoading />
            ))}
        </SheetContent>
      </Sheet>
    </div>
  );
};

interface ActionIconButtonProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  variant?: 'soft' | 'solid';
  disabled?: boolean;
}

const DrawerLoading = () => (
  <div className="flex h-full flex-col">
    <div className="border-lightGray flex items-center gap-2 border-b px-5 py-4">
      <SheetTitle className="text-base font-semibold">불러오는 중...</SheetTitle>
    </div>
    <div className="flex flex-1 items-center justify-center text-sm text-neutral-600">제출 정보를 불러오고 있어요.</div>
  </div>
);

const ActionIconButton = ({ label, icon, onClick, variant = 'soft', disabled = false }: ActionIconButtonProps) => {
  return (
    <Button
      variant="unstyled"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'flex size-11 items-center justify-center rounded-md disabled:opacity-40',
        variant === 'solid'
          ? 'bg-mainBlue text-white [--button-accent:var(--color-mainBlue)] hover:bg-blue-800'
          : 'text-mainBlue bg-blue-50 hover:bg-blue-100',
      )}
    >
      {icon}
    </Button>
  );
};
