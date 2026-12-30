import { ContestSlots } from './ContestSlots';
import QueryWrapper from '@providers/QueryWrapper';

const OngoingContestSetting = () => {
  return (
    <section aria-labelledby="ongoing-contest-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="ongoing-contest-heading" className="text-2xl font-bold text-neutral-900">
          홈에 표시할 대회
        </h2>
        <p className="mt-2 text-sm leading-6 text-neutral-500">
          홈에 표시할 대회를 최대 10개까지 선택할 수 있어요. 대회를 추가하거나 해제하면 홈에 바로 반영돼요.
        </p>
      </div>
      <QueryWrapper loadingStyle="my-0 h-20 max-w-[720px] rounded-lg" errorStyle="min-h-28 max-w-[720px]">
        <ContestSlots />
      </QueryWrapper>
    </section>
  );
};

export default OngoingContestSetting;
