import { Skeleton } from '@components/ui/skeleton';

const ProjectDetailPageSkeleton = () => (
  <div role="status" aria-label="프로젝트를 불러오는 중" className="mx-auto max-w-5xl">
    <Skeleton className="flex flex-col gap-5 bg-transparent">
      <div className="bg-lightGray h-6 w-2/5 rounded" />
      <div className="flex flex-col gap-3">
        <div className="bg-lightGray h-8 w-3/4 rounded sm:h-10" />
        <div className="bg-lightGray h-6 w-1/4 rounded" />
      </div>
      <div className="bg-lightGray mt-1 h-11 w-28 rounded" />
    </Skeleton>
    <Skeleton className="border-lightGray my-7 flex h-[50px] items-center rounded-none border-y bg-transparent sm:my-8">
      <div className="bg-lightGray h-4 w-40 rounded" />
    </Skeleton>
    <Skeleton className="grid gap-8 bg-transparent md:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
      <div className="space-y-4">
        <div className="bg-lightGray h-7 w-32 rounded" />
        <div className="bg-lightGray h-4 rounded" />
        <div className="bg-lightGray h-4 w-5/6 rounded" />
        <div className="bg-lightGray h-4 w-3/4 rounded" />
      </div>
      <div className="bg-lightGray h-32 rounded-md" />
    </Skeleton>
    <Skeleton className="mx-auto mt-9 aspect-[3/2] w-full max-w-[900px] sm:mt-12" />
  </div>
);

export default ProjectDetailPageSkeleton;
