import { QueryClient, QueryFunction } from "@tanstack/react-query";

// Laravel backend URL - auto-detect environment
function getApiBaseUrl(): string {
  // Production or custom API URL
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Replit environment - use relative path with port
  if (window.location.hostname.includes('replit')) {
    // Get current hostname and replace port
    const currentUrl = new URL(window.location.href);
    currentUrl.port = '8000';
    return `${currentUrl.protocol}//${currentUrl.hostname}:8000/api`;
  }
  
  // Local development
  return "http://localhost:8000/api";
}

const API_BASE_URL = getApiBaseUrl();

// Token management
const TOKEN_KEY = 'auth_token';

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // Prepend API_BASE_URL if url starts with /api
  const fullUrl = url.startsWith('/api') ? API_BASE_URL + url.replace('/api', '') : url;
  
  const headers: HeadersInit = data ? { "Content-Type": "application/json" } : {};
  
  // Add Authorization header if token exists
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const res = await fetch(fullUrl, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Build URL from queryKey
    let url = queryKey.join("/") as string;
    
    // Prepend API_BASE_URL if url starts with /api
    const fullUrl = url.startsWith('/api') ? API_BASE_URL + url.replace('/api', '') : url;
    
    const headers: HeadersInit = {};
    
    // Add Authorization header if token exists
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const res = await fetch(fullUrl, {
      headers,
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
