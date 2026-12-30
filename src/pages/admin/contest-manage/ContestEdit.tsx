import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unstable_usePrompt } from 'react-router-dom';
import { contestsOption } from '@queries/contest';
import Input from '@components/Input';
import { patchContest } from '@apis/contest';
import { useToast } from '@hooks/useToast';
import useContestName from '@hooks/useContestName';
import CategorySelect from '../CategorySelect';
import { ContestRequestDto } from '@dto/contestsDto';
import { useContestIdOrRedirect } from '@hooks/useId';
import QueryWrapper from '@providers/QueryWrapper';
import { AdminActionButton, AdminHeader } from '@components/admin';
import { getApiErrorMessage } from '@utils/error';

const ContestEdit = () => {
  const contestId = useContestIdOrRedirect();
  const prevName = useContestName();
  const [categoryId, setCategoryId] = useState<string>('');
  const [contestName, setContestName] = useState<string>('');
  const toast = useToast();
  const queryClient = useQueryClient();

  const { mutate: editContestName, isPending } = useMutation({
    mutationFn: (payload: ContestRequestDto) => patchContest(contestId, payload),
  });

  useEffect(() => {
    if (prevName) setContestName(prevName);
  }, [prevName]);

  const previousCategory = queryClient
    .getQueryData(contestsOption().queryKey)
    ?.find((contest) => contest.contestId === contestId)?.categoryId;
  unstable_usePrompt({
    when: ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname &&
      ((!!prevName && contestName !== prevName) ||
        (!!categoryId && previousCategory !== undefined && categoryId !== String(previousCategory))),
    message: '저장하지 않은 변경사항이 있어요. 이동할까요?',
  });

  const handleEdit = () => {
    if (!contestName) {
      toast('수정할 대회명을 입력해주세요.', 'error');
      return;
    }

    editContestName(
      {
        categoryId: Number(categoryId),
        contestName: contestName.trim(),
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({ queryKey: ['contests'] });
          toast('대회가 수정되었습니다.', 'success');
        },
        onError: (error) => {
          toast(getApiErrorMessage(error, '대회 수정에 실패했습니다.'), 'error');
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <AdminHeader title="대회 수정" />
      <div className="flex flex-col gap-7.5">
        <div className="flex items-center gap-2.5">
          <div className="w-[120px] shrink-0 text-neutral-600">대회 카테고리</div>
          <QueryWrapper loadingStyle="h-10 rounded-sm w-[250px]" errorStyle="h-50">
            <CategorySelect categoryId={categoryId} onChange={(id) => setCategoryId(id)} />
          </QueryWrapper>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-[120px] shrink-0 text-neutral-600">대회 이름</div>
          <Input
            compact
            aria-label="대회 이름"
            value={contestName}
            onChange={(e) => setContestName(e.target.value)}
            className="w-[250px] text-sm"
            placeholder="대회 이름을 입력해주세요."
          />
        </div>
      </div>
      <AdminActionButton disabled={!contestName || isPending} className="ml-auto" onClick={handleEdit}>
        수정하기
      </AdminActionButton>
    </div>
  );
};

export default ContestEdit;
