import { Skeleton } from '@components/ui/skeleton';

const TeamCardSkeleton = () => (
  <div className="flex aspect-[7/8] min-w-0 flex-col">
    <div className="bg-lightGray aspect-[3/2] shrink-0 rounded-md" />
    <div className="space-y-3 p-3">
      <div className="bg-lightGray mt-2 h-3.5 w-2/5 rounded" />
      <div className="bg-lightGray h-5 w-4/5 rounded" />
    </div>
  </div>
);

export const TeamCardGridSkeleton = () => (
  <section role="status" aria-label="프로젝트 목록을 불러오는 중">
    <Skeleton className="grid grid-cols-2 gap-4 bg-transparent sm:gap-5 md:grid-cols-3 md:gap-6 lg:grid-cols-4 lg:gap-7 xl:gap-8">
      {Array.from({ length: 8 }, (_, index) => (
        <TeamCardSkeleton key={index} />
      ))}
    </Skeleton>
  </section>
);
