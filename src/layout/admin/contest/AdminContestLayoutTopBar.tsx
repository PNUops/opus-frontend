import { useState } from 'react';
import ContestSelect from '@pages/admin/ContestSelect';
import { useContestId } from '@hooks/useId';
import QueryWrapper from '@providers/QueryWrapper';
import { MdArrowBackIos } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { Button } from '@components/ui/button';

const LayoutTopBar = () => {
  const contestIdParam = useContestId();
  const [contestId, setContestId] = useState<string>('');
  const navigate = useNavigate();

  const onChangeContest = (newContestId: string) => {
    setContestId(newContestId);
    if (Number(newContestId) !== contestIdParam) navigate(`/admin/contest/${newContestId}`);
  };

  return (
    <div className="flex gap-2 border-b px-8 py-2">
      <Button variant="unstyled" onClick={() => navigate('/admin')}>
        <MdArrowBackIos className="text-midGray hover:text-mainGreen inline text-2xl transition-all" />
      </Button>
      <QueryWrapper loadingStyle="h-10 my-0 rounded-sm w-[220px]" errorStyle="h-10">
        <ContestSelect contestId={contestId} onChange={onChangeContest} />
      </QueryWrapper>
    </div>
  );
};
export default LayoutTopBar;
