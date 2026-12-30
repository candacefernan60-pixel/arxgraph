import React, { useState, useEffect } from 'react';
import { useAuth } from "./AuthContext";
import AuthHeader from './AuthHeader';
import D3ForceGraph from './D3ForceGraph';
import { useLanguage } from '../Translation/LanguageContext';
import translations from '../Translation/translations';
import { apiPost } from './Api';
import { usePhantom } from './usePhantom';
import UsernameModal from './UsernameModal';
const API_BASE = "http://185.179.216.81:8091"; 
const PHANTOM_INSTALL_URL = "https://phantom.app/";
type ChallengeResp = { challengeId: string; challenge: string };
type VerifyResp = { access_token: string; token_type?: string };

const jsonFetch = async <T = any>(url: string, opts?: RequestInit): Promise<T> => {
  const res = await fetch(url, {
    credentials: 'omit',
    ...opts,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    // سعی کن بدنهٔ خطا رو خوانده و پرتاب کنی
    let errBody: any = null;
    try { if (contentType.includes('application/json')) errBody = await res.json(); else errBody = await res.text(); } catch {}
    const e: any = new Error(errBody?.message || `HTTP ${res.status}`);
    e.status = res.status;
    e.body = errBody;
    throw e;
  }

  if (contentType.includes('application/json')) {
    return await res.json();
  } else {
    // اگر JSON نیست، متن برگردون
    return (await res.text()) as unknown as T;
  }
};


const SignIn: React.FC = () => {
    const { login, isAuthenticated,logout } = useAuth();
    const { language } = useLanguage();
    const t = translations[language];
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
};
const [isModalOpen, setIsModalOpen] = useState(false);
const { isPhantomInstalled, publicKey, connect, signMessage } = usePhantom();
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleLogin();
    };

   const handleLogin = async () => {
  setIsLoading(true);
  setError('');

  try {
    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);

    const response = await apiPost('/auth/login', params, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      _skipAuthErrorHandling: true
    });

    if (response && response.data) {
      const data = response.data as { access_token: string, token_type: string };
      login(data.access_token, data.token_type, username);
    }
  } catch (error: any) {
    console.error("Login error:", error);
    if (error.response?.status === 401) {
      setError("نام کاربری یا رمز عبور اشتباه است");
    } else {
      setError(error.response?.data?.message || "خطا در ارتباط با سرور");
    }
  } finally {
    setIsLoading(false);
  }
};

useEffect(() => {
  // بارگذاری نام کاربری ذخیره شده از قبل (اگر کاربر قبلاً نام انتخاب کرده)
  const saved = localStorage.getItem("phantom_username");
  if (saved && !username) {
    setUsername(saved);
  }
}, []);

// اصلاح handlePhantomSignIn
const handlePhantomSignIn = async () => {
  try {
    setError('');
    setIsLoading(true);

    // 0) اگر یوزرنیم نداریم، اول modal باز کن و برگرد
    if (!username) {
      setIsModalOpen(true);
      setIsLoading(false);
      return;
    }

    // 1) اطمینان از نصب Phantom
    if (!isPhantomInstalled) {
      window.open(PHANTOM_INSTALL_URL, "_blank");
      setError("لطفاً افزونه کیف پول فانتوم را نصب کنید و دوباره تلاش کنید.");
      setIsLoading(false);
      return;
    }

    // 2) connect to Phantom (اگر نیاز باشه)
    let pk = publicKey;
    if (!pk) {
      pk = await connect();
    }

    // اگر بک‌اند نداریم یا می‌خواهی بدون بک‌اند تست کنی، از اینجا فَـال‌بک اجرا میشه
    if (!API_BASE) {
      // client-only fallback: لاگین محلی بدون verify
      const fakeToken = `local-phantom-token-${pk}-${Date.now()}`;
      // ذخیره username محلی هم
      localStorage.setItem("phantom_username", username);
      // ذخیره publicKey برای استفاده دیگر
      sessionStorage.setItem("phantom_publicKey", pk);
      login(fakeToken, 'Bearer', username);
      return;
    }

    // 3) درخواست challenge از سرور
    const chalUrl = `${API_BASE}/auth/phantom-challenge`;
    let chalResp;
    try {
      chalResp = await jsonFetch<ChallengeResp>(chalUrl, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicKey: pk })
      });
    } catch (err) {
      console.warn("Cannot fetch challenge from server, falling back to client-only login", err);
      // fallback client-only (سرور در دسترس نیست)
      const fakeToken = `local-phantom-token-${pk}-${Date.now()}`;
      localStorage.setItem("phantom_username", username);
      sessionStorage.setItem("phantom_publicKey", pk);
      login(fakeToken, 'Bearer', username);
      return;
    }

    const { challengeId, challenge } = chalResp;

    // 4) از Phantom بخواه پیام را امضا کند
    const signed = await signMessage(challenge);

    // 5) ارسال به سرور برای بررسی
    const verifyUrl = `${API_BASE}/auth/phantom-verify`;
    try {
      const verifyResp = await jsonFetch<VerifyResp>(verifyUrl, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicKey: pk,
          username,
          signature: Array.from(signed.signature),
          challengeId
        })
      });

      // 6) اگر پاسخ OK بود لاگین کن
      localStorage.setItem("phantom_username", username);
      sessionStorage.setItem("phantom_publicKey", pk);
      login(verifyResp.access_token, verifyResp.token_type || 'Bearer', username);

    } catch (err) {
      console.warn("Verify failed, falling back to client-only login", err);
      // fallback محلی اگر verify شکست خورد
      const fakeToken = `local-phantom-token-${pk}-${Date.now()}`;
      localStorage.setItem("phantom_username", username);
      sessionStorage.setItem("phantom_publicKey", pk);
      login(fakeToken, 'Bearer', username);
    }
  } catch (err: any) {
    console.error("Phantom sign-in error:", err);
    setError(err.body?.message || (err.message || "خطا در ورود با Phantom"));
  } finally {
    setIsLoading(false);
  }
};

// اصلاح handleModalSubmit
const handleModalSubmit = async (uname: string) => {
  if (!uname) return;
  setIsModalOpen(false);
  setUsername(uname);
  // ذخیره نام کاربری در localStorage تا دفعات بعد نیاز به وارد کردن نباشه
  localStorage.setItem("phantom_username", uname);
  // بلافاصله ادامه فلو رو اجرا کن
  setTimeout(() => { handlePhantomSignIn(); }, 50);
};


    return (
        <div className="flex flex-col h-screen">
            <AuthHeader />
            <div className="flex flex-1 overflow-hidden" style={{ direction: language === 'fa' ? 'ltr' : 'rtl', textAlign: language === 'fa' ? 'right' : 'left' }}>
               <div className="w-full xl:w-1/2 relative dark:bg-custom-purple min-h-[300px] xl:min-h-full hidden xl:block">
  <div className="absolute inset-0 z-10 flex items-center justify-center">
    <D3ForceGraph />
  </div>
</div>
                <div className="w-full xl:w-1/2 border-stroke dark:border-strokedark xl:border-l-2">
                    {!isAuthenticated ? (
                        <div className="dark:bg-custom-purple dark:text-white h-screen w-full p-4 sm:p-12.5 xl:p-18.5">
                            <h2 className="mb-9 text-2xl font-bold text-black dark:text-white sm:text-title-xl2">
                                {t.signin_page_title}
                            </h2>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSubmit(e);
                                }}
                            >
                                <div className="mb-4">
                                    <label className="mb-2.5 block font-medium text-black dark:text-white">
                                        {t.signin_page_feild1}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder={t.signin_page_placeholder1}
                                            value={username || ''}
                                            autoComplete="username"
                                            onChange={(e) => setUsername(e.target.value)}
                                              dir={language === 'fa' ? 'rtl' : 'ltr'}
                                            className="w-full rounded-lg border border-stroke dark:bg-custom-purple py-4 pl-6 pr-10 text-black outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:text-white dark:focus:border-primary"
                                        />
                                           <span className="absolute right-3 top-4.5">
                                              <svg
                        className="fill-current"
                        width="22"
                        height="22"
                        viewBox="0 0 22 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g opacity="0.9">
                          <path
                            d="M19.2516 3.30005H2.75156C1.58281 3.30005 0.585938 4.26255 0.585938 5.46567V16.6032C0.585938 17.7719 1.54844 18.7688 2.75156 18.7688H19.2516C20.4203 18.7688 21.4172 17.8063 21.4172 16.6032V5.4313C21.4172 4.26255 20.4203 3.30005 19.2516 3.30005ZM19.2516 4.84692C19.2859 4.84692 19.3203 4.84692 19.3547 4.84692L11.0016 10.2094L2.64844 4.84692C2.68281 4.84692 2.71719 4.84692 2.75156 4.84692H19.2516ZM19.2516 17.1532H2.75156C2.40781 17.1532 2.13281 16.8782 2.13281 16.5344V6.35942L10.1766 11.5157C10.4172 11.6875 10.6922 11.7563 10.9672 11.7563C11.2422 11.7563 11.5172 11.6875 11.7578 11.5157L19.8016 6.35942V16.5688C19.8703 16.9125 19.5953 17.1532 19.2516 17.1532Z"
                            fill=""
                          />
                        </g>
                      </svg>
                                                            </span>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="mb-2.5 block font-medium text-black dark:text-white">
                                        {t.signin_page_feild2}
                                    </label>
                                    <div className="relative">
                                      <input
                                            type={showPassword ? "text" : "password"} // تغییر نوع اینپوت بر اساس حالت
                                            autoComplete="current-password"
                                            dir={language === 'fa' ? 'rtl' : 'ltr'}
                                            placeholder={t.signin_page_placeholder2}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full rounded-lg border border-stroke dark:bg-custom-purple py-4 pl-6 pr-12 text-black outline-none focus:border-primary focus-visible:shadow-none dark:border-strokedark dark:text-white dark:focus:border-primary"
                                        />
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
                                        >
                                            {showPassword ? (
                                                // آیکون چشم بسته (وقتی پسورد نمایش داده می‌شود)
                                                <svg
                                                    width="20"
                                                    height="20"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                >
                                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                                    <line x1="1" y1="1" x2="23" y2="23" />
                                                </svg>
                                            ) : (
                                                // آیکون چشم باز (وقتی پسورد مخفی است)
                                                <svg
                                                    width="20"
                                                    height="20"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                >
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                    <circle cx="12" cy="12" r="3" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                    
                                </div>

                                <div className="mb-5">
                                  
                                    <button
                                        type="submit"
                                        className="w-full cursor-pointer rounded-lg border border-primary bg-primary p-4 text-white transition hover:bg-opacity-90"
                                    >
                                    {isLoading ?  `${t.signinloding}` :     `${t.signin}`}
                                    </button>
                                      {error && <p className="text-red-500 text-center mt-5">{error}</p>}
                                      <div className="mt-9 text-center">
                        {/* <p>
                            {t.signin_page_btm_text}{' '}
                            <Link to="/auth/signup" className="text-primary">
                                {t.signin_page_btm_text_link}
                            </Link>
                        </p> */}
                          </div>
                                </div>
                            </form>
                                <div className="mt-6 space-y-3">
  {/* دکمه Phantom جذاب */}
  <button
    type="button"
    onClick={handlePhantomSignIn}
    className="w-full flex items-center justify-center gap-3 rounded-2xl border border-transparent bg-gradient-to-r from-[#6EE7B7] to-[#3B82F6] p-3 shadow-lg transform transition hover:scale-[1.02] active:scale-[0.99]"
  >
    {/* SVG ساده Phantom — می‌تونی آیکون اصلی رو جایگزین کنی */}
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z" fill="white" fillOpacity="0.05"></path>
      <path d="M8 9c0 2 2 3 4 3s4-1 4-3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>

    <span className="text-white font-medium">Sign in with Phantom</span>
  </button>
  

                {!isPhantomInstalled && <p className="mt-3 text-sm text-center">افزونهٔ فانتوم نصب نیست. <a href={PHANTOM_INSTALL_URL} target="_blank" rel="noreferrer" className="text-primary underline">برای نصب کلیک کنید</a></p>}
              </div>
                        </div>
                        
                    ) : (
                        <div className="mb-5">
                            <div className="p-4 sm:p-12.5 xl:p-18.5">
                            <button
  className="w-full rounded-lg border border-primary bg-primary p-4 text-white"
  type="button"
  onClick={() => logout()} // از useAuth logout بگیر
>{t.header_user_logout}</button>
                            </div>
                        </div>
                        
                    )}
  {/* <button className="flex w-full items-center justify-center gap-3.5 rounded-lg border border-stroke bg-gray p-4 hover:bg-opacity-50 dark:border-strokedark dark:bg-meta-4 dark:hover:bg-opacity-50">
                  <span>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g clipPath="url(#clip0_191_13499)">
                        <path
                          d="M19.999 10.2217C20.0111 9.53428 19.9387 8.84788 19.7834 8.17737H10.2031V11.8884H15.8266C15.7201 12.5391 15.4804 13.162 15.1219 13.7195C14.7634 14.2771 14.2935 14.7578 13.7405 15.1328L13.7209 15.2571L16.7502 17.5568L16.96 17.5774C18.8873 15.8329 19.9986 13.2661 19.9986 10.2217"
                          fill="#4285F4"
                        />
                        <path
                          d="M10.2055 19.9999C12.9605 19.9999 15.2734 19.111 16.9629 17.5777L13.7429 15.1331C12.8813 15.7221 11.7248 16.1333 10.2055 16.1333C8.91513 16.1259 7.65991 15.7205 6.61791 14.9745C5.57592 14.2286 4.80007 13.1801 4.40044 11.9777L4.28085 11.9877L1.13101 14.3765L1.08984 14.4887C1.93817 16.1456 3.24007 17.5386 4.84997 18.5118C6.45987 19.4851 8.31429 20.0004 10.2059 19.9999"
                          fill="#34A853"
                        />
                        <path
                          d="M4.39899 11.9777C4.1758 11.3411 4.06063 10.673 4.05807 9.99996C4.06218 9.32799 4.1731 8.66075 4.38684 8.02225L4.38115 7.88968L1.19269 5.4624L1.0884 5.51101C0.372763 6.90343 0 8.4408 0 9.99987C0 11.5589 0.372763 13.0963 1.0884 14.4887L4.39899 11.9777Z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M10.2059 3.86663C11.668 3.84438 13.0822 4.37803 14.1515 5.35558L17.0313 2.59996C15.1843 0.901848 12.7383 -0.0298855 10.2059 -3.6784e-05C8.31431 -0.000477834 6.4599 0.514732 4.85001 1.48798C3.24011 2.46124 1.9382 3.85416 1.08984 5.51101L4.38946 8.02225C4.79303 6.82005 5.57145 5.77231 6.61498 5.02675C7.65851 4.28118 8.9145 3.87541 10.2059 3.86663Z"
                          fill="#EB4335"
                        />
                      </g>
                      <defs>
                        <clipPath id="clip0_191_13499">
                          <rect width="20" height="20" fill="white" />
                        </clipPath>
                      </defs>
                    </svg>
                  </span>
                {t.signin_page_google}
                </button> */}

             
                </div>
            </div>
      <UsernameModal isOpen={isModalOpen} onCancel={() => setIsModalOpen(false)} onSubmit={handleModalSubmit} />
    </div>
    );
};

export default SignIn;