import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet } from 'react-router-dom';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { useContestId } from '@hooks/useId';
import FullContainer from '@layout/FullContainer';
import { contestsOption } from '@queries/contest';

const AdminContestLayout = () => {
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
        <Outlet />
      </AdminQueryState>
    </FullContainer>
  );
};

export default AdminContestLayout;
