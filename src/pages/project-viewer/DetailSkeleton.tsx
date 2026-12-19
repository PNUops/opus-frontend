import { Skeleton } from '@components/ui/skeleton';

export const GithubCardSkeleton = () => (
  <Skeleton className="flex flex-col gap-5 overflow-hidden rounded-none bg-transparent">
    <div className="flex items-center rounded border border-gray-200 bg-white p-3">
      <div className="mx-5 h-10 w-10 rounded-full bg-gray-200" />
      <div className="ml-3 flex flex-1 flex-col gap-1 text-sm">
        <div className="h-4 w-32 rounded bg-gray-200" />
        <div className="hidden h-3 w-60 rounded bg-gray-200 sm:block" />
        <div className="h-3 w-20 rounded bg-gray-200" />
      </div>
      <div className="mx-5 h-6 w-6 rounded bg-gray-300" />
    </div>
  </Skeleton>
);
