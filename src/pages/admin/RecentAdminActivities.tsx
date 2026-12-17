import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/ko';
import { AdminActionButton } from '@components/admin';
import { recentAdminActivitiesOption } from '@queries/dashboard';

dayjs.extend(relativeTime);

const RecentAdminActivities = () => {
  const query = useQuery(recentAdminActivitiesOption());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const forbidden = axios.isAxiosError(query.error) && query.error.response?.status === 403;

  return (
    <section
      aria-labelledby="recent-admin-activities-title"
      className="w-full max-w-[720px] rounded-lg border border-gray-200 bg-white lg:min-h-[424px]"
    >
      <h2 id="recent-admin-activities-title" className="px-5 py-4 text-center text-base font-medium text-gray-900">
        최근 관리 이력
      </h2>
      {query.isPending ? (
        <p role="status" className="px-5 py-8 text-sm text-neutral-600">
          관리 이력을 불러오고 있어요.
        </p>
      ) : query.isError ? (
        <div className="flex flex-col items-start gap-3 px-5 py-8">
          <p role="alert" className="text-sm text-neutral-700">
            {forbidden ? '관리 이력을 볼 권한이 없습니다.' : '관리 이력을 불러오지 못했어요.'}
          </p>
          {!forbidden && (
            <AdminActionButton variant="outline" onClick={() => void query.refetch()}>
              다시 시도
            </AdminActionButton>
          )}
        </div>
      ) : query.data.length === 0 ? (
        <p className="px-5 py-8 text-sm text-neutral-600">최근 관리 이력이 없습니다.</p>
      ) : (
        <ul className="px-5 pb-4">
          {query.data.slice(0, 4).map((activity) => {
            const date = dayjs(activity.createdAt);
            return (
              <li key={activity.id} className="flex items-start gap-2 py-2">
                <span className="bg-mainBlue mt-2 size-2.5 shrink-0 rounded-full" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-base leading-[26px] break-words text-gray-900">{activity.summary}</p>
                  <div className="flex flex-wrap justify-between gap-x-2 text-sm leading-[22px] text-gray-500">
                    <p className="min-w-0 break-words">
                      대상: {activity.targetName} · 처리: {activity.actorName}
                      {activity.contestName && ` · ${activity.contestName}`}
                    </p>
                    {date.isValid() && (
                      <time dateTime={activity.createdAt} title={date.format('YYYY.MM.DD HH:mm')} className="shrink-0">
                        {date.locale('ko').from(dayjs(now))}
                      </time>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default RecentAdminActivities;
