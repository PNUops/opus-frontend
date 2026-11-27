import { Outlet } from 'react-router-dom';
import FullContainer from '@layout/FullContainer';

const AdminContestLayout = () => {
  return (
    <FullContainer fillViewport={false} className="my-0 py-10">
      <Outlet />
    </FullContainer>
  );
};

export default AdminContestLayout;
