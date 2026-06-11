// Shared in-memory state: page cache + authenticated user

export const S = {
  jobs: null, candidates: null, interviews: null, users: null,
  clear(...keys) {
    (keys.length ? keys : ['jobs','candidates','interviews','users']).forEach(k => this[k] = null);
  }
};

export let currentUser = null;
export function setCurrentUser(user) { currentUser = user; }
export function clearCurrentUser()   { currentUser = null; }
