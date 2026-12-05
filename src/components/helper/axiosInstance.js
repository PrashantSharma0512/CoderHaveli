import axios from 'axios';

let storeRef;

export const injectStore = (_store) => {
  storeRef = _store;
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    
  },
  withCredentials: true,
});

// Attach access token to request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = storeRef?.getState().login.accessToken;
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Single-flight refresh lock so concurrent 401/403 responses share one refresh-token call
let refreshPromise = null;

// Auto-refresh token on 401/403
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthEndpoint =
      requestUrl.includes('/api/auth/refresh-token') ||
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register') ||
      requestUrl.includes('/api/auth/logout');

    if ((status === 401 || status === 403) && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .get(`${BASE_URL}/api/auth/refresh-token`, {
              withCredentials: true,
            })
            .then((res) => {
              const newAccessToken = res.data.accessToken;
              storeRef?.dispatch({ type: 'auth/updateAccessToken', payload: newAccessToken });
              return newAccessToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        storeRef?.dispatch({ type: 'auth/logout' });
        // 🚫 Don't redirect here — AuthLayout will handle it
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
