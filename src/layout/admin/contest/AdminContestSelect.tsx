import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import Input from '@components/Input';
import { Button } from '@components/ui/button';
import { Dialog, DialogTrigger } from '@components/ui/dialog';
import { ContestPickerContent } from '@pages/admin/ContestPickerContent';
import { adminContestSidebarSections } from '@constants/adminSidebarData';
import { contestsOption } from '@queries/contest';

const AdminContestSelect = ({ contestId }: { contestId: number | null }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const query = useQuery({ ...contestsOption(), enabled: open || contestId !== null });
  const contests = query.data ?? [];
  const selected = contests.find((contest) => contest.contestId === contestId);
  const label = contestId === null ? '전체 관리' : (selected?.contestName ?? '대회 관리');
  const filtered = contests.filter((contest) =>
    contest.contestName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch('');
  };
  const choose = (nextId: number | null) => {
    changeOpen(false);
    if (nextId === contestId && (nextId !== null || pathname === '/admin')) return;
    const task = adminContestSidebarSections
      .flatMap((section) => section.links)
      .find(({ to }) => matchPath({ path: `/admin/contest/:contestId/${to}`, end: false }, pathname));
    navigate(nextId === null ? '/admin' : `/admin/contest/${nextId}/${task?.to ?? 'projects'}`);
  };
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          aria-label={`관리 대상: ${label}`}
          className="w-full min-w-0 justify-between gap-2 px-2 sm:px-3"
        >
          <span className="truncate">{label}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0" />
        </Button>
      </DialogTrigger>
      <ContestPickerContent
        title="관리 대상 선택"
        description="관리할 대회를 선택하세요."
        search={
          <>
            <Button variant="ghost" className="w-full justify-start" onClick={() => choose(null)}>
              전체 관리로 이동
            </Button>
            <Input
              type="search"
              aria-label="대회 검색"
              placeholder="대회 검색"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </>
        }
      >
        {query.isPending ? (
          <p role="status" className="p-2 text-sm">
            대회 목록을 불러오는 중이에요.
          </p>
        ) : query.isError ? (
          <div role="alert" className="p-2 text-sm">
            대회 목록을 불러오지 못했어요.{' '}
            <Button variant="ghost" onClick={() => void query.refetch()}>
              다시 시도
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <p role="status" className="p-2 text-sm">
            표시할 대회가 없어요.
          </p>
        ) : (
          filtered.map((contest) => (
            <Button
              key={contest.contestId}
              variant="ghost"
              aria-pressed={contest.contestId === contestId}
              className="aria-pressed:bg-mainBlue/10 aria-pressed:text-mainBlue h-auto min-h-11 w-full justify-between gap-2 text-left whitespace-normal"
              onClick={() => choose(contest.contestId)}
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{contest.contestName}</span>
              {contest.contestId === contestId && <Check aria-hidden className="size-4 shrink-0" />}
            </Button>
          ))
        )}
      </ContestPickerContent>
    </Dialog>
  );
};

export default AdminContestSelect;
