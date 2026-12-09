import { useEffect } from 'react';
import { Home, MessageSquareShare, X } from 'lucide-react';
import { useMediaQuery } from '@react-hookz/web';
import { Link, parsePath, useLocation, useMatches } from 'react-router-dom';

import AdminContestSidebar from '@layout/admin/contest/AdminContestSidebar';
import { useSidebar } from '@layout/SidebarContext';
import { Sheet, SheetContent, SheetTitle } from '@components/ui/sheet';
import { adminDashboardLink, adminSidebarSections } from '@constants/adminSidebarData';
import { EXTERNAL_LINKS } from '@constants/external-links';
import { parsePositiveId } from '@utils/id';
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

const AdminSidebar = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px)') ?? false;
  const { isOpen, open, close, triggerRef } = useSidebar();
  const location = useLocation();
  const contestMatch = useMatches().find(({ handle }) => {
    if (typeof handle !== 'object' || handle === null || !('adminSidebar' in handle)) return false;
    return handle.adminSidebar === 'contest';
  });
  const contestId = contestMatch ? parsePositiveId(contestMatch.params.contestId) : null;

  useEffect(() => {
    close();
  }, [location.pathname, location.search, location.hash, isDesktop, close]);

  if (!isDesktop) {
    return (
      <Sheet open={isOpen} onOpenChange={(nextOpen) => (nextOpen ? open() : close())}>
        <SheetContent
          id="admin-mobile-navigation"
          side="left"
          className="w-[min(360px,calc(100vw-32px))] gap-0 bg-white pb-[env(safe-area-inset-bottom)] data-[state=closed]:duration-300 data-[state=open]:duration-300 motion-reduce:animate-none motion-reduce:transition-none"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus({ preventScroll: true });
          }}
        >
          <SheetTitle className="sr-only">관리자 메뉴</SheetTitle>
          <AdminSidebarContent contestId={contestId} isDesktop={isDesktop} onNavigate={close} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      aria-label="관리자 사이드 내비게이션"
      className="border-lightGray fixed top-0 bottom-0 left-0 z-30 flex w-[272px] flex-col border-r bg-white"
    >
      <AdminSidebarContent contestId={contestId} isDesktop={isDesktop} onNavigate={close} />
    </aside>
  );
};

interface AdminSidebarContentProps {
  contestId: number | null;
  isDesktop: boolean;
  onNavigate: () => void;
}

const AdminSidebarContent = ({ contestId, isDesktop, onNavigate }: AdminSidebarContentProps) => {
  const location = useLocation();

  const isGlobalLinkActive = (to: string) => {
    const target = parsePath(to);
    return location.pathname === target.pathname && location.hash === (target.hash ?? '');
  };
  const isDashboardActive = isGlobalLinkActive(adminDashboardLink.to);
  const DashboardIcon = adminDashboardLink.icon;

  return (
    <>
      <div className={cn('flex items-center', isDesktop ? 'h-header justify-center px-6' : 'h-16 gap-3 px-3')}>
        <Link
          to="/admin"
          onClick={onNavigate}
          aria-label="관리자 대시보드로 이동"
          className="flex items-center justify-center"
          replace
        >
          <img
            src={logoOpusAdmin}
            alt="OPUS Admin"
            className={cn('w-auto', isDesktop ? 'h-14 max-w-[196px]' : 'h-7')}
          />
        </Link>
        {!isDesktop && (
          <button
            type="button"
            aria-label="관리자 메뉴 닫기"
            aria-expanded="true"
            aria-controls="admin-mobile-navigation"
            onClick={onNavigate}
            className="border-lightGray text-mainBlue hover:bg-whiteGray focus-visible:outline-mainBlue flex min-h-11 items-center gap-1.5 rounded-md border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          >
            <X className="size-4" aria-hidden />
            관리 메뉴
          </button>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto py-5">
        <Link
          to={adminDashboardLink.to}
          onClick={onNavigate}
          className={globalLinkClass({ isActive: isDashboardActive })}
          aria-current={isDashboardActive ? 'page' : undefined}
        >
          <DashboardIcon
            className={cn('h-5 w-5', isDashboardActive ? 'text-mainBlue' : 'text-gray-500')}
            strokeWidth={1.8}
            aria-hidden
          />
          <span>{adminDashboardLink.label}</span>
        </Link>

        {adminSidebarSections.map((section) => (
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
                  onClick={onNavigate}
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
            <AdminContestSidebar contestId={contestId} isDesktop={isDesktop} onNavigate={onNavigate} />
          </QueryWrapper>
        )}
      </nav>

      <div className="mt-auto py-5">
        <Link to="/" onClick={onNavigate} className={utilityItemClass}>
          <Home className="h-5 w-5 text-gray-500" strokeWidth={1.8} aria-hidden />
          <span>서비스 홈</span>
        </Link>
        <a
          href={EXTERNAL_LINKS.FEEDBACK}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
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
    </>
  );
};

export default AdminSidebar;
