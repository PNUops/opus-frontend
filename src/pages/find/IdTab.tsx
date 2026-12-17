import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { getFindEmail } from '@apis/signIn';
import { Button } from '@components/ui/button';
import { getApiErrorMessage, getApiErrorStatus } from '@utils/error';
import { getRequiredInputError } from '@utils/requiredInput';
import StudentNumberRow from '../auth/StudentNumberRow';
import { authPrimaryButtonClass, authSecondaryButtonClass, authStepClass } from '../auth/styles';

const IdTab = () => {
  const [studentId, setStudentId] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const lookup = useMutation({ mutationFn: getFindEmail, gcTime: 0 });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lookup.isPending) return;
    setSubmitted(true);
    if (studentId) lookup.mutate({ studentId });
  };

  if (lookup.isSuccess || getApiErrorStatus(lookup.error) === 404) {
    return (
      <div className={authStepClass}>
        <div role="status" className="bg-mainBlue/5 flex flex-col gap-2 rounded-lg p-5">
          <span className="text-sm text-neutral-600">{lookup.isSuccess ? '가입한 이메일' : '아이디 조회 결과'}</span>
          <strong className="text-mainBlue text-lg font-medium break-all">
            {lookup.isSuccess ? lookup.data.email : '회원을 찾을 수 없습니다.'}
          </strong>
        </div>
        <Button type="button" variant="outline" className={authSecondaryButtonClass} onClick={() => lookup.reset()}>
          다시 찾기
        </Button>
      </div>
    );
  }

  const error = lookup.isError
    ? getApiErrorMessage(lookup.error, '아이디를 찾지 못했어요. 다시 시도해 주세요.')
    : submitted
      ? getRequiredInputError(studentId)
      : undefined;

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={lookup.isPending}>
      <fieldset disabled={lookup.isPending} className={authStepClass}>
        <legend className="sr-only">아이디 찾기</legend>
        <StudentNumberRow
          id="find-student-id"
          placeholder="학번 또는 교번"
          value={studentId}
          setValue={(value) => {
            if (lookup.isError) lookup.reset();
            setStudentId(value);
          }}
          error={error}
        />
        <Button type="submit" className={authPrimaryButtonClass} loading={lookup.isPending}>
          아이디 확인
        </Button>
      </fieldset>
    </form>
  );
};

export default IdTab;
