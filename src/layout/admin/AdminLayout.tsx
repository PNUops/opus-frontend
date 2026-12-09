import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';

import useAuth from '@hooks/useAuth';
import { useSidebar } from '@layout/SidebarContext';
import AdminSidebar from './sidebar/AdminSidebar';
import { AdminUiProvider } from '@components/admin/AdminUiContext';

const AdminLayout = () => {
  const { isAdmin } = useAuth();
  const { toggle, isOpen, triggerRef } = useSidebar();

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
        <AdminSidebar />
        <main className="min-w-0 flex-1 bg-white lg:ml-[272px]">
          <div className="sticky top-0 z-20 bg-white px-4 py-3 sm:px-8 lg:hidden">
            <button
              ref={triggerRef}
              id="admin-menu-trigger"
              type="button"
              aria-label="관리자 메뉴 열기"
              aria-expanded={isOpen}
              aria-controls="admin-mobile-navigation"
              onClick={toggle}
              className="border-lightGray text-mainBlue hover:bg-whiteGray focus-visible:outline-mainBlue flex min-h-11 items-center gap-1.5 rounded-md border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Menu className="size-4" aria-hidden />
              관리 메뉴
            </button>
          </div>
          <Outlet />
        </main>
      </div>
    </AdminUiProvider>
  );
};

export default AdminLayout;
