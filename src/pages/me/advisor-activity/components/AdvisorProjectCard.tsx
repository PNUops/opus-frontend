import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import { projectDetailLink } from '@pages/project-viewer/projectDetailLink';
import { ChevronDown } from 'lucide-react';

import { cn } from '@utils/classname';

import type { AdvisorProject, AdvisorSubmissionFile } from '../types';
import { getAdvisorRoleLabel } from '../utils/format';
import { AdvisorSubmissionPanel } from './AdvisorSubmissionPanel';
import { Button } from '@components/ui/button';

interface AdvisorProjectCardProps {
  targetRef?: Ref<HTMLElement>;
  contestId: number;
  expanded: boolean;
  feedbackDrafts: Record<number, string>;
  isLoadingSubmissions?: boolean;
  project: AdvisorProject;
  savingSubmissionId?: number | null;
  selectedSubmissionId: number | null;
  onAttachFeedbackFiles: (submissionId: number, files: File[]) => void;
  onChangeFeedback: (submissionId: number, value: string) => void;
  onDownloadFile: (file: AdvisorSubmissionFile) => void;
  onRemoveFeedbackFile: (submissionId: number, file: AdvisorSubmissionFile) => void;
  onSaveFeedback: (submissionId: number) => void;
  onSelectSubmission: (submissionId: number) => void;
  onToggle: () => void;
}

export const AdvisorProjectCard = ({
  targetRef,
  contestId,
  expanded,
  feedbackDrafts,
  isLoadingSubmissions = false,
  project,
  savingSubmissionId = null,
  selectedSubmissionId,
  onAttachFeedbackFiles,
  onChangeFeedback,
  onDownloadFile,
  onRemoveFeedbackFile,
  onSaveFeedback,
  onSelectSubmission,
  onToggle,
}: AdvisorProjectCardProps) => {
  const hasPendingFeedback = project.pendingFeedbackCount > 0;

  return (
    <article
      ref={targetRef}
      className="border-lightGray scroll-mt-4 rounded-lg border bg-white px-3 py-4 text-sm xl:px-5"
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center xl:gap-8">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-4">
          <span className="text-mainBlue rounded-md bg-blue-50 px-3 py-1.5 text-xs font-bold">
            {getAdvisorRoleLabel(project.roleType)}
          </span>
          <h3 className="min-w-0 text-base leading-6 font-semibold break-words text-neutral-950">
            {project.projectName?.trim() || '프로젝트명 미등록'}
          </h3>
          {project.trackName?.trim() && (
            <span className="bg-whiteGray rounded-full px-3 py-1 text-xs text-neutral-700">{project.trackName}</span>
          )}
          <span className="bg-whiteGray rounded-full px-3 py-1 text-xs text-neutral-700">
            {project.teamName?.trim() || '팀명 미등록'}
          </span>
        </div>

        <div className="text-midGray flex items-center gap-2.5 text-xs xl:justify-self-center">
          <span
            className={cn('h-2 w-2 rounded-full', hasPendingFeedback ? 'bg-amber-500' : 'bg-blue-400')}
            aria-hidden
          />
          <span>피드백 작성 대기 {project.pendingFeedbackCount}건</span>
        </div>

        <div className="flex flex-wrap gap-3 xl:justify-self-end">
          <Link
            {...projectDetailLink(contestId, project.teamId)}
            className="border-mainBlue text-mainBlue focus-visible:outline-mainBlue inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-center text-sm font-medium transition-colors hover:bg-blue-50 focus-visible:outline-2"
          >
            프로젝트 보기
          </Link>
          <Button
            variant="unstyled"
            onClick={onToggle}
            className="border-mainBlue text-mainBlue inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-center text-sm font-medium hover:bg-blue-50"
            aria-expanded={expanded}
          >
            피드백 작성
            <ChevronDown className={cn('ml-2 size-4 transition-transform duration-300', expanded && 'rotate-180')} />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div
          className={cn(
            'min-h-0 overflow-hidden transition-transform duration-300 ease-out',
            expanded ? 'translate-y-0' : '-translate-y-2',
          )}
        >
          <AdvisorSubmissionPanel
            isLoading={isLoadingSubmissions}
            savingSubmissionId={savingSubmissionId}
            submissions={project.submissions}
            selectedSubmissionId={selectedSubmissionId}
            feedbackDrafts={feedbackDrafts}
            onAttachFeedbackFiles={onAttachFeedbackFiles}
            onChangeFeedback={onChangeFeedback}
            onDownloadFile={onDownloadFile}
            onRemoveFeedbackFile={onRemoveFeedbackFile}
            onSaveFeedback={onSaveFeedback}
            onSelectSubmission={onSelectSubmission}
          />
        </div>
      </div>
    </article>
  );
};
