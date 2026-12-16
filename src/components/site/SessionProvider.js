"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const SessionContext = createContext({
  status: "loading",
  user: null,
  unread: 0,
  notifications: [],
  refresh: async () => {},
  setUnread: () => {},
});

/**
 * Loads the signed-in user on the client so that public pages stay cacheable
 * (user-specific data is never baked into the server-rendered HTML).
 */
export function SessionProvider({ children }) {
  const [state, setState] = useState({ status: "loading", user: null, unread: 0, notifications: [] });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store", credentials: "same-origin" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setState({ status: "ready", user: data.user, unread: data.unread, notifications: data.notifications });
    } catch {
      setState((s) => ({ ...s, status: "error" }));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side session load
    refresh();
  }, [refresh]);

  const setUnread = useCallback((unread) => setState((s) => ({ ...s, unread })), []);
  const value = useMemo(() => ({ ...state, refresh, setUnread }), [state, refresh, setUnread]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
