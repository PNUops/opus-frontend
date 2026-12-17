import { Skeleton } from '@components/ui/skeleton';
import { TeamCardGridSkeleton } from './TeamCardSkeleton';

export const ContestTitleSkeleton = () => <Skeleton className="h-8 w-3/4 max-w-md lg:h-10" />;
export const ContestBannerSkeleton = () => <Skeleton className="h-50 rounded-sm" />;

export const ContestNoticeListSkeleton = () => (
  <section role="status" aria-label="대회 공지사항을 불러오는 중">
    <Skeleton className="grid gap-1 bg-transparent sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-5">
      <div className="px-1 py-1.5 sm:pt-3">
        <div className="bg-lightGray h-4 w-7 rounded-sm" />
      </div>
      <div className="divide-y divide-neutral-200/80">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-11 flex-col justify-center gap-2 px-1 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-2"
          >
            <div className="bg-lightGray h-3.5 w-full max-w-sm rounded-sm" />
            <div className="bg-lightGray h-3 w-28 shrink-0 rounded-sm" />
          </div>
        ))}
      </div>
    </Skeleton>
  </section>
);

const ContestPageSkeleton = () => (
  <div className="flex flex-col gap-6 sm:gap-8">
    <div className="flex flex-col gap-3">
      <ContestTitleSkeleton />
      <ContestBannerSkeleton />
    </div>
    <ContestNoticeListSkeleton />
    <TeamCardGridSkeleton />
  </div>
);

export default ContestPageSkeleton;
