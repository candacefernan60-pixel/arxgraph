// AuthContext.tsx
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

interface AuthContextType {
  isAuthenticated: boolean;
  username?: string | null;
  accessToken?: string | null;
  login: (token: string, tokenType: string, username: string) => void;
  logout: () => void;
  clearAuth: () => void; // <-- NEW
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const getInitialAuth = () => {
    const tok = sessionStorage.getItem("access_token");
    return !!tok;
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(getInitialAuth());
  const [username, setUsername] = useState<string | null>(() => sessionStorage.getItem("username"));
  const [accessToken, setAccessToken] = useState<string | null>(() => sessionStorage.getItem("access_token"));

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      sessionStorage.setItem("isAuthenticated", "true");
      sessionStorage.setItem("access_token", accessToken);
      if (username) sessionStorage.setItem("username", username);
    } else {
      sessionStorage.removeItem("isAuthenticated");
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("username");
    }
  }, [isAuthenticated, accessToken, username]);

  const login = (token: string, tokenType: string, usernameParam: string) => {
    setAccessToken(token);
    setIsAuthenticated(true);
    setUsername(usernameParam);
    sessionStorage.setItem("token_type", tokenType || "Bearer");
    navigate("/dashboard", { replace: true });
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUsername(null);
    setAccessToken(null);
    sessionStorage.clear();
    console.log("شما از حساب کاربری خارج شدید.");
    navigate("/", { replace: true });
  };

  const clearAuth = () => {
    // پاک می‌کنه فقط توکن/username/isAuthenticated بدون نَویگِیت
    setIsAuthenticated(false);
    setUsername(null);
    setAccessToken(null);
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("token_type");
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("isAuthenticated");
    console.log("Auth cleared (no navigation).");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, username: username ?? undefined, accessToken: accessToken ?? undefined, login, logout, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
