// hooks/useAuthAxios.ts
import { useEffect, useMemo } from 'react';
import axios, { AxiosInstance } from 'axios';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';

/**
 * Custom hook that creates an axios instance with authorization handling
 * and automatic token refresh capability
 */
export const useAuthAxios = (): AxiosInstance => {
  const { refreshToken, setIsAuthenticated } = useAuth();
  const router = useRouter();
  
  // Create axios instance
  const axiosInstance = useMemo(() => {
    const instance = axios.create({
      withCredentials: true // Always send cookies with requests
    });

    // Add request interceptor to ensure token is valid
    instance.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for handling token expiry
    instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        // If error is 401 Unauthorized and request hasn't been retried yet
        if (
          error.response?.status === 401 && 
          !originalRequest._retry &&
          // Prevent infinite loops for refresh endpoint
          !originalRequest.url.includes('/api/refresh')
        ) {
          originalRequest._retry = true;
          
          try {
            // Try to refresh the token
            const refreshSucceeded = await refreshToken();
            
            if (refreshSucceeded) {
              // Retry the original request
              return instance(originalRequest);
            } else {
              // If refresh failed, redirect to login
              setIsAuthenticated(false);
              router.push('/signin-org');
              return Promise.reject(error);
            }
          } catch (refreshError) {
            console.error('Token refresh error:', refreshError);
            setIsAuthenticated(false);
            router.push('/signin-org');
            return Promise.reject(error);
          }
        }
        
        // For any other errors, just reject
        return Promise.reject(error);
      }
    );

    return instance;
  }, [refreshToken, setIsAuthenticated, router]);

  return axiosInstance;
};

export default useAuthAxios;
