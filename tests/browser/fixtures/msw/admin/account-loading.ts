import { http } from 'msw';

function waitForRelease(event: string) {
  return new Promise<void>((resolve) => window.addEventListener(event, () => resolve(), { once: true }));
}

const summaryReady = waitForRelease('resolve-account-summary');
const listReady = waitForRelease('resolve-account-list');

// Once released, continue to the existing summary and list fixtures.
export const handlers = [
  http.get('/api/admin/members/summary', async () => {
    await summaryReady;
  }),
  http.get('/api/admin/members', async () => {
    await listReady;
  }),
];
