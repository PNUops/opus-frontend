import { Home, MessageSquareShare } from 'lucide-react';
import { Link, parsePath, useLocation } from 'react-router-dom';

import AdminContestSidebar from '@layout/admin/contest/AdminContestSidebar';
import { getAdminGlobalMenu } from '@constants/adminSidebarData';
import { EXTERNAL_LINKS } from '@constants/external-links';
import { cn } from '@utils/classname';
import logoOpusAdmin from '../logo-opus-admin.svg';
import QueryWrapper from '@providers/QueryWrapper';

const globalLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'mx-4 flex min-h-11 items-center gap-3 rounded-md px-4 text-[14px] font-semibold transition-colors focus-visible:outline-mainBlue focus-visible:outline-2 lg:min-h-10',
    isActive ? 'bg-[#e8f2f7] text-gray-950' : 'text-gray-800 hover:bg-mainBlue/5',
  );

const utilityItemClass =
  'hover:bg-mainBlue/5 flex min-h-11 items-center gap-3 border-l-[3px] border-l-transparent px-5 text-[14px] font-medium text-gray-700 transition-colors hover:text-gray-950 lg:min-h-10';

const AdminSidebar = ({ contestId }: { contestId: number | null }) => {
  const location = useLocation();

  const isGlobalLinkActive = (to: string) => {
    const target = parsePath(to);
    return location.pathname === target.pathname && location.hash === (target.hash ?? '');
  };
  const { links, sections } = getAdminGlobalMenu(contestId);

  return (
    <aside
      aria-label="관리자 사이드 내비게이션"
      className="border-lightGray fixed top-0 bottom-0 left-0 z-30 flex w-[272px] flex-col border-r bg-white"
    >
      <div className="h-header flex items-center justify-center px-6">
        <Link to="/admin" aria-label="관리자 대시보드로 이동" className="flex items-center justify-center" replace>
          <img src={logoOpusAdmin} alt="OPUS Admin" className="h-14 w-auto max-w-[196px]" />
        </Link>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto py-5">
        {links.map(({ to, label, icon: Icon }) => {
          const isActive = isGlobalLinkActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={globalLinkClass({ isActive })}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                className={cn('h-5 w-5', isActive ? 'text-mainBlue' : 'text-gray-500')}
                strokeWidth={1.8}
                aria-hidden
              />
              <span>{label}</span>
            </Link>
          );
        })}

        {sections.map((section) => (
          <section key={section.title} className="mt-6">
            <h2 className="mx-4 mb-2 text-xs font-normal text-gray-500">{section.title}</h2>
            {section.links.map(({ icon: Icon, label, to }) => {
              const isActive = to ? isGlobalLinkActive(to) : false;

              if (!to) {
                return (
                  <div
                    key={label}
                    aria-disabled="true"
                    className="mx-4 flex min-h-11 items-center gap-3 rounded-md px-4 text-[14px] font-semibold text-gray-500 lg:min-h-10"
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={1.8} aria-hidden />
                    <span>{label}</span>
                    <span className="ml-auto text-xs font-normal">준비 중</span>
                  </div>
                );
              }

              return (
                <Link
                  key={to}
                  to={to}
                  className={globalLinkClass({ isActive })}
                  aria-current={isActive ? 'location' : undefined}
                >
                  <Icon
                    className={cn('h-5 w-5', isActive ? 'text-mainBlue' : 'text-gray-500')}
                    strokeWidth={1.8}
                    aria-hidden
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </section>
        ))}

        {contestId !== null && (
          <QueryWrapper loadingStyle="mx-5 mt-6 h-[520px]" errorStyle="mx-5 mt-6 min-h-40 text-sm">
            <AdminContestSidebar contestId={contestId} />
          </QueryWrapper>
        )}
      </nav>

      <div className="mt-auto py-5">
        <Link to="/" className={utilityItemClass}>
          <Home className="h-5 w-5 text-gray-500" strokeWidth={1.8} aria-hidden />
          <span>서비스 홈</span>
        </Link>
        <a
          href={EXTERNAL_LINKS.FEEDBACK}
          target="_blank"
          rel="noopener noreferrer"
          className={`${utilityItemClass} group relative`}
        >
          <MessageSquareShare className="h-5 w-5 text-gray-500" strokeWidth={1.8} aria-hidden />
          <span>의견 보내기</span>
          <span
            id="feedback-tooltip"
            role="tooltip"
            className="pointer-events-none absolute bottom-full left-5 z-50 mb-2 w-max max-w-64 rounded-md bg-gray-900 px-3 py-2 text-xs font-light text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            OPUS 사용 중 발견한 문제나 개선 의견을 남겨주세요.
          </span>
        </a>
      </div>
    </aside>
  );
};

export default AdminSidebar;
