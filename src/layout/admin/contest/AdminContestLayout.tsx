import { useQuery } from '@tanstack/react-query';
import { matchPath, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { useContestId } from '@hooks/useId';
import FullContainer from '@layout/FullContainer';
import { projectSection } from '@constants/adminSidebarData';
import { contestsOption } from '@queries/contest';

const AdminContestLayout = () => {
  const { pathname } = useLocation();
  const contestId = useContestId();
  const contestQuery = useQuery({ ...contestsOption(), enabled: contestId !== null });

  if (
    contestId === null ||
    (contestQuery.isSuccess && !contestQuery.data.some((contest) => contest.contestId === contestId))
  ) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <FullContainer className="my-0 py-10">
      <AdminQueryState query={contestQuery} label="대회 목록">
        {projectSection.links.some(({ to }) =>
          matchPath({ path: `/admin/contest/:contestId/${to}`, end: false }, pathname),
        ) && (
          <nav
            aria-label={projectSection.title}
            className="border-lightGray mb-6 flex max-w-full flex-wrap gap-x-4 border-b"
          >
            {projectSection.links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className="focus-visible:outline-mainBlue aria-[current]:border-mainBlue aria-[current]:text-mainBlue inline-flex min-h-11 items-center border-b-2 border-transparent text-sm aria-[current]:font-semibold"
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
        <Outlet />
      </AdminQueryState>
    </FullContainer>
  );
};

export default AdminContestLayout;
