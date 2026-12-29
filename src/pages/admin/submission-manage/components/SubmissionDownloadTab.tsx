import { AdminResponsiveList } from '@components/admin/AdminResponsiveList';
import { AdminMobileFilters } from '@components/admin/AdminMobileFilters';
import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, RefreshCw } from 'lucide-react';

import { AdminActionButton } from '@components/admin';
import Checkbox from '@components/ui/checkbox';
import { AdminFilterSelect } from '@components/admin/AdminFilterSelect';
import { useToast } from '@hooks/useToast';
import { useContestIdOrRedirect } from '@hooks/useId';
import { postSubmissionDownloads } from '@apis/submission';
import { submissionDownloadsOption } from '@queries/submission';
import { downloadFromResponse } from '@utils/download';
import { getApiErrorMessage } from '@utils/error';
import type { SubmissionArchiveResponseDto, SubmissionDownloadTargetDto } from '@dto/submissionDto';
import { Button } from '@components/ui/button';

const emptyArchives: SubmissionArchiveResponseDto[] = [];
const rowKey = (archive: SubmissionArchiveResponseDto) => `${archive.submissionTypeId}-${archive.trackId}`;

/** bytes → 사람이 읽기 쉬운 용량 (MB/GB) */
const formatSize = (bytes: number) => {
  const mb = bytes / 1024 / 1024;
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)}GB` : `${Math.round(mb)}MB`;
};

/** value/label 쌍을 중복 없이 추출해 FilterDropDown 옵션으로 변환 */
const toUniqueOptions = (
  archives: SubmissionArchiveResponseDto[],
  getValue: (a: SubmissionArchiveResponseDto) => number,
  getLabel: (a: SubmissionArchiveResponseDto) => string,
  placeholder: string,
) => {
  const map = new Map<string, string>();
  archives.forEach((a) => map.set(String(getValue(a)), getLabel(a)));
  return [{ label: placeholder, value: '' }, ...[...map].map(([value, label]) => ({ label, value }))];
};

export const SubmissionDownloadTab = () => {
  const toast = useToast();
  const contestId = useContestIdOrRedirect();
  const [typeFilter, setTypeFilter] = useState('');
  const [trackFilter, setTrackFilter] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const { data, isPending } = useQuery({
    ...submissionDownloadsOption(contestId),
    throwOnError: (_error, query) => query.state.data === undefined,
  });
  const archives = data?.targets ?? emptyArchives;

  const downloadMutation = useMutation({
    mutationFn: (targets: SubmissionDownloadTargetDto[]) => postSubmissionDownloads(contestId, targets),
    onSuccess: (response) => {
      downloadFromResponse(response, '제출파일.zip');
      toast('다운로드를 시작했어요.', 'success');
    },
    onError: (error) => toast(getApiErrorMessage(error, '다운로드에 실패했어요.'), 'error'),
  });

  const toTarget = (archive: SubmissionArchiveResponseDto): SubmissionDownloadTargetDto => ({
    submissionTypeId: archive.submissionTypeId,
    trackId: archive.trackId,
  });

  const typeOptions = useMemo(
    () =>
      toUniqueOptions(
        archives,
        (a) => a.submissionTypeId,
        (a) => a.submissionItemName,
        '제출 항목',
      ),
    [archives],
  );
  const trackOptions = useMemo(
    () =>
      toUniqueOptions(
        archives,
        (a) => a.trackId,
        (a) => a.trackName,
        '분과',
      ),
    [archives],
  );

  const filteredArchives = useMemo(
    () =>
      archives.filter(
        (a) =>
          (typeFilter === '' || String(a.submissionTypeId) === typeFilter) &&
          (trackFilter === '' || String(a.trackId) === trackFilter),
      ),
    [archives, typeFilter, trackFilter],
  );

  const selectedCount = filteredArchives.reduce(
    (count, archive) => count + Number(selectedKeys.has(rowKey(archive))),
    0,
  );

  const toggleRow = (key: string) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAll = (checked: boolean) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      filteredArchives.forEach((a) => (checked ? next.add(rowKey(a)) : next.delete(rowKey(a))));
      return next;
    });
  };

  const handleReset = () => {
    setTypeFilter('');
    setTrackFilter('');
    setSelectedKeys(new Set());
  };

  const selectedTargets = archives.filter((archive) => selectedKeys.has(rowKey(archive))).map(toTarget);
  const handleDownloadSelected = () => {
    if (selectedTargets.length > 0) downloadMutation.mutate(selectedTargets);
  };

  const handleDownloadRow = (archive: SubmissionArchiveResponseDto) => {
    downloadMutation.mutate([toTarget(archive)]);
  };

  const selectAllProps = {
    checked: selectedCount > 0 && selectedCount === filteredArchives.length,
    indeterminate: selectedCount > 0 && selectedCount < filteredArchives.length,
    disabled: filteredArchives.length === 0,
    onChange: toggleAll,
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AdminMobileFilters
            title="다운로드 필터"
            onReset={handleReset}
            fields={[
              { id: 'type', label: '제출 항목', value: typeFilter, options: typeOptions, onChange: setTypeFilter },
              { id: 'track', label: '분과', value: trackFilter, options: trackOptions, onChange: setTrackFilter },
            ]}
          >
            <AdminFilterSelect value={typeFilter} options={typeOptions} onChange={setTypeFilter} />
            <AdminFilterSelect value={trackFilter} options={trackOptions} onChange={setTrackFilter} />
            <Button
              variant="unstyled"
              onClick={handleReset}
              aria-label="필터 초기화"
              className="border-lightGray hover:bg-whiteGray flex size-11 items-center justify-center rounded-md border text-neutral-600"
            >
              <RefreshCw size={16} />
            </Button>
          </AdminMobileFilters>
        </div>
        <AdminActionButton
          size="sm"
          className="max-lg:min-h-11"
          onClick={handleDownloadSelected}
          disabled={selectedTargets.length === 0 || downloadMutation.isPending}
        >
          <Download size={16} />
          선택 다운로드
        </AdminActionButton>
      </div>

      <Checkbox {...selectAllProps} aria-label="표시된 항목 전체 선택" className="lg:hidden">
        전체 선택
      </Checkbox>
      <AdminResponsiveList
        label="제출 파일 다운로드 목록"
        loading={isPending}
        items={filteredArchives}
        getKey={rowKey}
        primaryKey="name"
        emptyText="다운로드할 제출물이 없어요."
        tableClassName="min-w-[720px]"
        columns={[
          {
            key: 'selection',
            label: '선택',
            header: <Checkbox {...selectAllProps} aria-label="전체 선택" />,
            render: (archive) => (
              <Checkbox
                checked={selectedKeys.has(rowKey(archive))}
                onChange={() => toggleRow(rowKey(archive))}
                aria-label={`${archive.submissionItemName} ${archive.trackName} 선택`}
              />
            ),
          },
          { key: 'name', label: '제출 항목', render: (archive) => archive.submissionItemName },
          { key: 'track', label: '분과', render: (archive) => archive.trackName },
          { key: 'count', label: '제출 팀 수', render: (archive) => `${archive.submittedTeamCount}개` },
          { key: 'size', label: '예상 용량', render: (archive) => formatSize(archive.estimatedSize) },
        ]}
        actions={(archive) => (
          <AdminActionButton
            size="icon"
            className="h-11 w-11 lg:h-8 lg:w-8"
            aria-label="다운로드"
            disabled={downloadMutation.isPending}
            onClick={() => handleDownloadRow(archive)}
          >
            <Download size={16} />
          </AdminActionButton>
        )}
      />
    </div>
  );
};
