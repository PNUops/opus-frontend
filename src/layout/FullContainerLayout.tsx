import { Outlet } from 'react-router-dom';
import FullContainer from './FullContainer';

const FullContainerLayout = () => {
  return (
    <main className="flex-1">
      <FullContainer>
        <Outlet />
      </FullContainer>
    </main>
  );
};

export default FullContainerLayout;
