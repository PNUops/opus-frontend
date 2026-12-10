import type { InvitationStatus } from '@dto/invitationDto';
export const statusLabels: Record<InvitationStatus, string> = {
  PENDING: '초대 대기',
  EXPIRED: '만료',
  ACCEPTED: '수락 완료',
  CANCELED: '취소',
};
export const displayTime = (time: string) => time.slice(0, 16).replace(/-/g, '.').replace('T', ' ');
export const pageSize = 20;
export function remainingTime(ms: number) {
  const minutes = Math.max(0, Math.ceil(ms / 60000));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days) return days + '일 ' + (hours % 24) + '시간 남음';
  if (hours) return hours + '시간 남음';
  return minutes > 0 ? minutes + '분 남음' : '수락 기한 도달';
}
