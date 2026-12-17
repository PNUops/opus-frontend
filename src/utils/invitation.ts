const key = 'opus.oauth.invitation';
const pathPrefix = '/invitations/';

export const INVITATION_REISSUE_INTERVAL_MS = 10_000;
export const isInvitationToken = (token: string) => /^[A-Za-z0-9_-]+$/.test(token);

export const intervalMs = (later: string, earlier: string) => Date.parse(later + 'Z') - Date.parse(earlier + 'Z');

export const invitationPath = (token: string) => pathPrefix + encodeURIComponent(token);

export const safeInvitationPath = (path: unknown): string | null =>
  typeof path === 'string' && path.startsWith(pathPrefix) && isInvitationToken(path.slice(pathPrefix.length))
    ? path
    : null;

export function rememberOAuthReturn(path: unknown) {
  const target = safeInvitationPath(path);
  if (target) sessionStorage.setItem(key, JSON.stringify({ path: target, until: Date.now() + 10 * 60_000 }));
  else consumeOAuthReturn();
}

export function consumeOAuthReturn() {
  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return typeof saved?.until === 'number' && saved.until > Date.now() ? safeInvitationPath(saved.path) : null;
  } catch {
    return null;
  }
}
