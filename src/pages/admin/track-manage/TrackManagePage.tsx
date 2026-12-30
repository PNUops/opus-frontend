import { AdminQueryState } from '@components/admin/AdminQueryState';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@hooks/useToast';
import { AdminHeader, AdminCardCreateButton } from '@components/admin';
import { Dialog, DialogTrigger } from '@components/ui/dialog';
import { getContestTracks, createContestTrack, deleteContestTrack } from '@apis/track';
import { TrackDeleteConfirmModal, TrackModal } from './TrackModal';
import { settleTrackThumbnail } from './useTrackThumbnail';
import TrackCard from './TrackCard';
import { useContestIdOrRedirect } from '@hooks/useId';
import { getApiErrorMessage } from '@utils/error';

const TrackManagePage = () => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const contestId = useContestIdOrRedirect();
  const [createOpen, setCreateOpen] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const listQuery = useQuery({
    queryKey: ['tracks', contestId],
    queryFn: () => getContestTracks(contestId),
    enabled: !!contestId,
  });

  const {
    mutate: createTrackMutation,
    isPending: isCreating,
    error: createError,
    reset: resetCreate,
  } = useMutation({
    mutationFn: (payload: { trackName: string }) => createContestTrack(contestId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks', contestId] });
    },
  });

  const {
    mutate: deleteTrackMutation,
    isPending: isDeleting,
    isError: deleteFailed,
    reset: resetDelete,
  } = useMutation({
    mutationFn: async (trackId: number) => {
      await settleTrackThumbnail(queryClient, contestId, trackId);
      return deleteContestTrack(contestId, trackId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks', contestId] });
    },
    onError: (error) => {
      toast(getApiErrorMessage(error, '분과 삭제에 실패했어요.'), 'error');
    },
  });

  const handleCreateTrack = (trackName: string) => {
    if (isCreating) return;
    createTrackMutation({ trackName }, { onSuccess: () => setCreateOpen(false) });
  };

  const handleDeleteTrack = (trackId: number) => {
    if (isDeleting) return;
    deleteTrackMutation(trackId, { onSuccess: () => setDeleteTarget(null) });
  };

  const { data: tracks } = listQuery;

  return (
    <div className="flex w-full flex-col">
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (open) resetCreate();
          setCreateOpen(open);
        }}
      >
        <AdminHeader title="분과 관리">
          <DialogTrigger asChild>
            <AdminCardCreateButton>+ 새 분과</AdminCardCreateButton>
          </DialogTrigger>
        </AdminHeader>
        {createOpen && (
          <TrackModal
            isPending={isCreating}
            error={createError}
            resetError={resetCreate}
            type="create"
            onSubmit={handleCreateTrack}
            onClose={() => setCreateOpen(false)}
          />
        )}
      </Dialog>
      <AdminQueryState query={listQuery}>
        <div className="mt-6">
          {!tracks || tracks.length === 0 ? (
            <div className="bg-whiteGray rounded-md p-4 text-center text-neutral-600">아직 등록된 분과가 없어요.</div>
          ) : (
            <ul
              aria-label="분과 목록"
              className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] items-start gap-4"
            >
              {tracks.map((track) => (
                <li key={`${contestId}-${track.trackId}`} className="min-w-0">
                  <TrackCard
                    contestId={contestId}
                    track={track}
                    onDelete={() => {
                      resetDelete();
                      setDeleteTarget({ id: track.trackId, name: track.trackName });
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </AdminQueryState>
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
      >
        {deleteTarget && (
          <TrackDeleteConfirmModal
            isPending={isDeleting}
            isError={deleteFailed}
            trackName={deleteTarget.name}
            onSubmit={() => {
              handleDeleteTrack(deleteTarget.id);
            }}
          />
        )}
      </Dialog>
    </div>
  );
};

export default TrackManagePage;
