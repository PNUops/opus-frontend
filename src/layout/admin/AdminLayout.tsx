import { useMediaQuery } from '@react-hookz/web';
import { Link, Navigate, Outlet, useMatches } from 'react-router-dom';

import useAuth from '@hooks/useAuth';
import { parsePositiveId } from '@utils/id';
import AdminContestSelect from './contest/AdminContestSelect';
import logoOpusAdmin from './logo-opus-admin.svg';
import AdminSidebar from './sidebar/AdminSidebar';
import AdminMobileNavigation from './AdminMobileNavigation';
import { AdminUiProvider } from '@components/admin/AdminUiContext';

const AdminLayout = () => {
  const isDesktop = useMediaQuery('(min-width: 1024px)') ?? false;
  const { isAdmin } = useAuth();
  const contestMatch = useMatches().find(({ handle }) => {
    if (typeof handle !== 'object' || handle === null || !('adminSidebar' in handle)) return false;
    return handle.adminSidebar === 'contest';
  });
  const contestId = contestMatch ? parsePositiveId(contestMatch.params.contestId) : null;

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <AdminUiProvider>
      <div className="flex flex-1 flex-col bg-white">
        <nav
          aria-label="관리자 내비게이션"
          className="border-lightGray sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b bg-white px-3 sm:gap-5 sm:px-6"
        >
          <Link
            to="/admin"
            aria-label="관리자 대시보드로 이동"
            className="focus-visible:outline-mainBlue shrink-0 rounded-md"
          >
            <img src={logoOpusAdmin} alt="OPUS Admin" className="w-24 sm:w-32" />
          </Link>
          <div className="min-w-0 flex-1 sm:max-w-sm">
            <AdminContestSelect key={contestId ?? 'global'} contestId={contestId} />
          </div>
          {!isDesktop && <AdminMobileNavigation contestId={contestId} />}
        </nav>
        {isDesktop && <AdminSidebar contestId={contestId} />}
        <main className="flex min-w-0 flex-1 flex-col bg-white lg:ml-[272px]">
          <Outlet key={contestId ?? 'global'} />
        </main>
      </div>
    </AdminUiProvider>
  );
};

export default AdminLayout;
