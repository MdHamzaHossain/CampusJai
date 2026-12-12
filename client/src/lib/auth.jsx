// Who is logged in. Saved in the browser so a refresh keeps you logged in.
// (Simple on purpose - real sessions are future work.)
import { createContext, useContext, useState } from "react";

const KEY = "campusjai-user";
const AuthContext = createContext(null);

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser());

  function login(newUser) {
    localStorage.setItem(KEY, JSON.stringify(newUser));
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem(KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Use inside any component: const { user, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
