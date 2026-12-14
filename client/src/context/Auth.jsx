import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { api } from "../lib/api";

const Context = createContext(null);

export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const expired = () => setUser(null);

    window.addEventListener("lg-expired", expired);

    if (sessionStorage.getItem("lg_token")) {
      api("/auth/me")
        .then((response) => {
          setUser(response.user);
        })
        .catch(() => {
          sessionStorage.removeItem("lg_token");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      window.removeEventListener(
        "lg-expired",
        expired
      );
    };
  }, []);

  // Login function

  async function login(body) {
    const response = await api("/auth/login", {
      method: "POST",
      body
    });

    sessionStorage.setItem(
      "lg_token",
      response.accessToken
    );

    setUser(response.user);
  }

  // Logout function

  async function logout() {
    try {
      await api("/auth/logout", {
        method: "POST"
      });
    } finally {
      sessionStorage.removeItem("lg_token");

      setUser(null);
    }
  }

  return (
    <Context.Provider
      value={{
        user,
        loading,
        login,
        logout
      }}
    >
      {children}
    </Context.Provider>
  );
}