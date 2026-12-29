import { http } from 'msw';

function holdContestQuery(path: string, releaseEvent: string) {
  const released = new Promise<void>((resolve) =>
    window.addEventListener(releaseEvent, () => resolve(), { once: true }),
  );
  return http.get(path, async ({ request }) => {
    if (new URL(request.url).searchParams.has('contestId')) await released;
  });
}

export const handlers = [
  holdContestQuery('/api/admin/invitations', 'release-invitation-list'),
  holdContestQuery('/api/admin/invitations/summary', 'release-invitation-summary'),
];
