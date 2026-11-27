import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getSession, logoutRequest } from "../services/hospitalService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check a saved token
  const [expiredMessage, setExpiredMessage] = useState("");

  // On first load: if a token is saved, ask the backend whether it is still valid.
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }
    getSession()
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  // The Axios interceptor fires this event when the token expires.
  useEffect(() => {
    const onExpired = (e) => {
      setUser(null);
      setExpiredMessage(e.detail || "Your session has expired. Please log in again.");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const saveLogin = useCallback(({ token, user: u }) => {
    localStorage.setItem("token", token);
    setExpiredMessage("");
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      /* the token is removed below even if the request fails */
    }
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, saveLogin, logout, expiredMessage }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
