import { Outlet } from 'react-router-dom';
import FullContainer from './FullContainer';

const FullContainerLayout = () => {
  return (
    <main className="flex flex-1 flex-col">
      <FullContainer>
        <Outlet />
      </FullContainer>
    </main>
  );
};

export default FullContainerLayout;
