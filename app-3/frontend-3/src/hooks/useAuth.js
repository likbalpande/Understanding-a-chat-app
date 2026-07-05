import { useEffect, useState } from 'react';
import { api, getToken, clearToken } from '../api.js';

// Owns the auth/session state for the app: validates the stored token on load,
// and exposes get-in / logout actions.
export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((data) => setUser(data.username))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function getIn(username, password) {
    const data = await api.getIn(username, password);
    setUser(data.username);
    return data;
  }

  function logout() {
    api.logout();
    setUser(null);
  }

  return { user, loading, getIn, logout };
}
