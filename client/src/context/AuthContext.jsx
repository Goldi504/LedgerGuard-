import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleExpiration = () => {
      setUser(null);
    };

    window.addEventListener(
      "lg-expired",
      handleExpiration
    );

    const restoreSession = async () => {
      const token =
        sessionStorage.getItem("lg_token");

      try {
        if (token) {
          const { data } = await authAPI.me();

          setUser(data.user);
        }
      } catch {
        sessionStorage.removeItem("lg_token");
      } finally {
        setLoading(false);
      }
    };

    restoreSession();

    return () => {
      window.removeEventListener(
        "lg-expired",
        handleExpiration
      );
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);

    sessionStorage.setItem(
      "lg_token",
      data.accessToken
    );

    localStorage.setItem(
      "lg_last_tenant",
      credentials.tenantId
    );

    setUser(data.user);

    return data;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      sessionStorage.removeItem("lg_token");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};