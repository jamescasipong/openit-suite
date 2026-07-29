import { API_URL } from "@/env/api";

/**
 * Enhanced fetch wrapper that handles session termination
 */
export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  // Handle session termination
  if (response.status === 401) {
    try {
      const errorData = await response.clone().json();
      if (errorData.error === 'SESSION_TERMINATED') {
        console.warn('Session terminated, redirecting to login');
        // Clear any client-side auth state
        localStorage.removeItem('user');
        sessionStorage.clear();
        // Redirect to login
        window.location.href = '/signin-org';
        return response; // Return to prevent further processing
      }
    } catch (e) {
      // If we can't parse the error, fall through to normal error handling
    }
  }

  return response;
}

/**
 * API wrapper for authenticated requests
 */
export async function apiRequest<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const response = await authFetch(`${API_URL}${endpoint}`, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ 
      message: 'An error occurred' 
    }));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }

  return response.json();
}
