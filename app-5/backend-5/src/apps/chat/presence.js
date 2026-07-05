import { db } from '../../database/index.js';

// username -> number of open sockets (a user with 2 tabs is still one online
// person). We count so one closed tab doesn't mark a still-connected user off.
const online = new Map();

// Returns true only when the user actually TRANSITIONS to online (0 -> 1), so
// callers broadcast a single "connected" event (not once per extra tab).
export function markOnline(username) {
  const prev = online.get(username) || 0;
  online.set(username, prev + 1);
  return prev === 0;
}

// Returns true only when the user's LAST socket closes (transitions to offline),
// so callers broadcast a single "disconnected" event.
export function markOffline(username) {
  const n = (online.get(username) || 0) - 1;
  if (n <= 0) {
    online.delete(username);
    return true;
  }
  online.set(username, n);
  return false;
}

// Every logged-in user with an online flag, active first then alphabetical.
// Used by GET /users for the INITIAL render (deltas come over the socket).
export function getUserList() {
  return db.users
    .map((u) => ({ username: u.username, online: online.has(u.username) }))
    .sort((a, b) => {
      if (a.online !== b.online) return a.online ? -1 : 1;
      return a.username.localeCompare(b.username);
    });
}
