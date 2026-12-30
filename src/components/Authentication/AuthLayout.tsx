import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

/**
 * وقتی وارد مسیرهای auth میشیم این کامپوننت mount میشه
 * و auth رو پاک میکنه تا ورود خودکار رخ نده.
 */
const AuthLayout: React.FC = () => {
  const { clearAuth } = useAuth();

  useEffect(() => {
    // پاک‌سازی احراز هر بار که وارد صفحه های auth می‌شیم
    clearAuth();
    // optional debug:
    console.log("[AuthLayout] cleared auth on enter /auth/*");
  }, []);

  return (
    <div className="auth-page min-h-screen">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
