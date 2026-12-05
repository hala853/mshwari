import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { setAccessToken, setUnauthorizedHandler } from "../api/client";
import { useQueryClient } from "@tanstack/react-query";

const AuthContext = createContext(null);
const SESSION_KEY = "mishwari_session";
function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const queryClient = useQueryClient();
  // استعادة التوكن بعد Refresh، وتسجيل الخروج تلقائياً عند 401.
  useEffect(() => { setAccessToken(session?.token); }, []);
  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.clear();
      setAccessToken(null);
      sessionStorage.removeItem(SESSION_KEY);
      setSession(null);
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient]);
  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    role: session?.user?.role ?? "client",
    isLoggedIn: !!session,
    login: (next) => {
      queryClient.clear();
      setAccessToken(next.token);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSession(next);
    },
    logout: () => {
      queryClient.clear();
      setAccessToken(null);
      sessionStorage.removeItem(SESSION_KEY);
      setSession(null);
    },
  }), [session, queryClient]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
