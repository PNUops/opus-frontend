import { useMediaQuery } from '@react-hookz/web';
import { Outlet, useMatches } from 'react-router-dom';

import useAuth from '@hooks/useAuth';
import { parsePositiveId } from '@utils/id';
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
    return (
      <div className="w-full rounded bg-white p-6 text-center shadow-md">
        <p className="text-mainRed text-xl">관리자 권한이 없습니다.</p>
      </div>
    );
  }

  return (
    <AdminUiProvider>
      <div className="flex flex-1 flex-col bg-white">
        {isDesktop && <AdminSidebar contestId={contestId} />}
        <main className="flex min-w-0 flex-1 flex-col bg-white lg:ml-[272px]">
          {!isDesktop && <AdminMobileNavigation contestId={contestId} />}
          <Outlet />
        </main>
      </div>
    </AdminUiProvider>
  );
};

export default AdminLayout;
