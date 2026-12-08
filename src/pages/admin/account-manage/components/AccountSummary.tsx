import { useQuery } from '@tanstack/react-query';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { memberSummaryOption } from '@queries/admin/member';
import { getMemberErrorMessage } from '../memberError';

export const AccountSummary = () => {
  const query = useQuery(memberSummaryOption());
  const data = query.data;
  const cards = [
    {
      label: '전체 회원',
      value: data ? data.activeCount + data.withdrawnCount : 0,
    },
    { label: '활성 회원', value: data?.activeCount ?? 0 },
    { label: '탈퇴 회원', value: data?.withdrawnCount ?? 0 },
  ];
  return (
    <section aria-label="전체 회원 요약">
      <AdminQueryState
        query={query}
        label="회원 요약"
        errorMessage={query.error ? getMemberErrorMessage(query.error) : undefined}
      >
        <dl className="grid grid-cols-3 gap-x-3 gap-y-6 sm:max-w-2xl">
          {cards.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs leading-5 text-neutral-600 sm:text-sm">{label}</dt>
              <dd className="mt-2 text-xl leading-8 font-semibold break-words text-neutral-900 tabular-nums sm:text-2xl">
                {value.toLocaleString('ko-KR')}
                <span className="ml-1 text-sm font-normal text-neutral-600">명</span>
              </dd>
            </div>
          ))}
        </dl>
      </AdminQueryState>
    </section>
  );
};
