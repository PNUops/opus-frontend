import { useSuspenseQuery } from '@tanstack/react-query';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { Skeleton } from '@components/ui/skeleton';
import { memberSummaryOption } from '@queries/admin/member';
import type { MemberSummaryDto } from '@dto/admin/memberDto';
import { getMemberErrorMessage } from '../memberError';

export const AccountSummary = () => {
  const query = useSuspenseQuery(memberSummaryOption());
  return (
    <AdminQueryState
      query={query}
      label="회원 요약"
      errorMessage={query.error ? getMemberErrorMessage(query.error) : undefined}
    >
      <AccountSummaryCards data={query.data} />
    </AdminQueryState>
  );
};

export const AccountSummaryCards = ({ data }: { data?: MemberSummaryDto }) => {
  const cards = [
    { label: '전체 회원', value: data && data.activeCount + data.withdrawnCount },
    { label: '활성 회원', value: data?.activeCount },
    { label: '탈퇴 회원', value: data?.withdrawnCount },
  ];
  return (
    <>
      {!data && (
        <p role="status" className="sr-only">
          회원 요약을 불러오는 중입니다.
        </p>
      )}
      <dl aria-busy={!data} className="grid grid-cols-3 gap-x-3 gap-y-6 sm:max-w-2xl">
        {cards.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs leading-5 text-neutral-600 sm:text-sm">{label}</dt>
            <dd className="mt-2 min-h-8 text-xl leading-8 font-semibold break-words text-neutral-900 tabular-nums sm:text-2xl">
              {value === undefined ? (
                <Skeleton className="h-6 w-14 max-w-full" />
              ) : (
                <>
                  {value.toLocaleString('ko-KR')}
                  <span className="ml-1 text-sm font-normal text-neutral-600">명</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
};
