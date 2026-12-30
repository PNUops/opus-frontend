import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import { AdminQueryState } from '@components/admin/AdminQueryState';
import { memberWithdrawalOption } from '@queries/admin/member';
import { AccountDialog, type AccountDialogProps } from './AccountDialog';
import { WITHDRAWAL_REASON_LABEL } from '../accountManage';
import { getMemberErrorMessage } from '../memberError';
import { AccountNotice } from './AccountNotice';

export const WithdrawalHistoryDialog = ({ member, onClose }: Pick<AccountDialogProps, 'member' | 'onClose'>) => {
  const query = useQuery(memberWithdrawalOption(member.memberId));
  const history = query.data;
  return (
    <AccountDialog
      mobileHistorySheet
      member={member}
      title="탈퇴 처리 내역"
      description="탈퇴 정보와 기존 기록의 보존 정책을 확인합니다."
      onClose={onClose}
    >
      <AdminQueryState
        query={query}
        label="탈퇴 내역"
        errorMessage={query.error ? getMemberErrorMessage(query.error) : undefined}
      >
        {history && (
          <div className="space-y-5">
            <section className="space-y-3">
              <h4 className="border-lightGray border-b pb-3 font-semibold">탈퇴 처리 정보</h4>
              <dl className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-4 text-sm leading-6">
                <dt className="text-neutral-600">처리 일시</dt>
                <dd>
                  {history.withdrawnAt && dayjs(history.withdrawnAt).isValid()
                    ? dayjs(history.withdrawnAt).format('YYYY.MM.DD HH:mm')
                    : '기록된 처리 시각이 없습니다.'}
                </dd>
                <dt className="text-neutral-600">탈퇴 사유</dt>
                <dd>{history.reason ? WITHDRAWAL_REASON_LABEL[history.reason] : '기록된 사유가 없습니다.'}</dd>
                <dt className="text-neutral-600">처리 관리자</dt>
                <dd>{history.processedBy?.name ?? '기록된 관리자가 없습니다. (본인 탈퇴 또는 이전 기록)'}</dd>
              </dl>
            </section>
            <section className="space-y-2 text-sm">
              <h4 className="font-medium">상세 메모</h4>
              <p className="bg-whiteGray border-lightGray rounded-md border px-3 py-3 leading-6 break-words whitespace-pre-wrap text-neutral-600">
                {history.detail || '기록된 상세 사유가 없습니다.'}
              </p>
            </section>
            <AccountNotice>
              <p className="text-mainBlue font-medium">기존 운영 기록은 보존됩니다.</p>
              <p className="text-xs">평가·제출·지도 기록은 각 기능의 기존 화면에서 관리합니다.</p>
            </AccountNotice>
          </div>
        )}
      </AdminQueryState>
    </AccountDialog>
  );
};
