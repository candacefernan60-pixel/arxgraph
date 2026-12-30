import axios, { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// اضافه کردن ویژگی سفارشی به AxiosRequestConfig
declare module 'axios' {
  interface AxiosRequestConfig {
    _skipAuthErrorHandling?: boolean;
  }
}

// ایجاد نمونه axios
const api = axios.create({
 baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
     'Accept': 'application/json',
  },
});

// Interceptor برای افزودن توکن به هدرها
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any) => Promise.reject(error)
);

// Interceptor برای مدیریت خطاها
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: any) => {
    // اگر درخواست شامل فلگ skip باشد، خطا را بدون پردازش رد کنید
    if (error.config?._skipAuthErrorHandling) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // حذف اطلاعات احراز هویت
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('isAuthenticated');
      sessionStorage.removeItem('username');
      sessionStorage.removeItem('token_type');
      
      alert('رمز عبور منقضی شده، لطفاً مجدداً وارد حساب کاربری خود شوید.');
      
      // هدایت به صفحه ورود
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } else if (error.response?.status >= 500) {
      console.error('خطای سرور. لطفاً بعداً تلاش کنید.');
    } else if (error.response?.data?.message) {
      console.error(error.response.data.message);
    } else {
      console.error('خطایی رخ داده است.');
    }
    
    return Promise.reject(error);
  }
);

// تابع wrapper برای درخواست GET
export const apiGet = async <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
  
  const source = axios.CancelToken.source();
  const timeout = setTimeout(() => {
    source.cancel('Timeout');
  }, 300000); // 10 ثانیه timeout

  try {
    const response = await api.get<T>(url, {
      ...config,
      cancelToken: source.token
    });
    clearTimeout(timeout);
    return response;
  } catch (error) {
    clearTimeout(timeout);
    throw error;
  }
  //return api.get<T>(url, config);
};

// تابع wrapper برای درخواست POST
export const apiPost = async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
  return api.post<T>(url, data, config);
};

// تابع wrapper برای درخواست PUT
export const apiPut = async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
  return api.put<T>(url, data, config);
};

// تابع wrapper برای درخواست DELETE
export const apiDelete = async <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
  return api.delete<T>(url, config);
};

export default api;