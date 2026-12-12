// Who is logged in. The server keeps the session in an httpOnly cookie,
// so this page can't read or fake it: we ask the server with /api/me.
import { createContext, useContext, useEffect, useState } from "react";
import { api, LOGGED_OUT_EVENT } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // the server ended the session (expired, or logged out in another tab)
    function handleLoggedOut() {
      setUser(null);
    }
    window.addEventListener(LOGGED_OUT_EVENT, handleLoggedOut);

    api("/me")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecked(true));

    return () => window.removeEventListener(LOGGED_OUT_EVENT, handleLoggedOut);
  }, []);

  // The server has already set the cookie; just remember the user
  function login(newUser) {
    setUser(newUser);
  }

  // Ask the server again (e.g. after the email was verified)
  async function refresh() {
    try {
      setUser(await api("/me"));
    } catch {
      setUser(null);
    }
  }

  async function logout() {
    await api("/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }

  // Wait for the first check, so a refresh doesn't bounce to the login page
  if (!checked) return null;

  return (
    <AuthContext.Provider value={{ user, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

// Use inside any component: const { user, login, logout, refresh } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
