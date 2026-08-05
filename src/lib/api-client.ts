import { authClient } from "./auth-client";

/**
 * Base URL for the backend API server.
 *
 * We call the backend directly using the `NEXT_PUBLIC_API_URL` environment
 * variable (see .env.local). This avoids any separate proxy/rewrite route.
 */
const API_BASE_URL: string =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

/**
 * Fetch a fresh JWT token from Better Auth.
 * The JWT plugin exposes `GET /api/auth/token` which returns
 * a short-lived bearer token we can send to the backend.
 */
async function getJwtToken(): Promise<string | null> {
  try {
    // The jwtClient plugin is typed as `any`, so we cast to access the token method
    const authClientWithJwt = authClient as unknown as {
      token: () => Promise<{ data?: { token?: string } | null }>;
    };
    const { data } = await authClientWithJwt.token();
    return data?.token || null;
  } catch {
    return null;
  }
}

/**
 * Typed API response wrapper.
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Generic fetch wrapper that:
 * 1. Attaches the JWT bearer token from Better Auth
 * 2. Handles JSON serialization/deserialization
 * 3. Provides consistent error handling
 */
export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token = await getJwtToken();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    // Attach JWT bearer token if available
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    console.log(API_BASE_URL)

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
    console.log(response)

    // Handle non-JSON responses
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const body = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error:
            body.message ||
            body.error ||
            body.msg ||
            `Request failed with status ${response.status}`,
        };
      }

      return {
        success: true,
        data: body as T,
      };
    }

    // Non-JSON response
    const text = await response.text();
    if (!response.ok) {
      return {
        success: false,
        error: text || `Request failed with status ${response.status}`,
      };
    }

    return {
      success: true,
      data: text as unknown as T,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Network request failed",
    };
  }
}

// ---------------------------------------------------------------------------
// Public API methods
// ---------------------------------------------------------------------------

export const api = {
  /**
   * GET request to the backend.
   */
  get: <T = unknown>(endpoint: string) =>
    apiRequest<T>(endpoint, { method: "GET" }),

  /**
   * POST request to the backend.
   */
  post: <T = unknown>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  /**
   * PATCH request to the backend.
   */
  patch: <T = unknown>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  /**
   * PUT request to the backend.
   */
  put: <T = unknown>(endpoint: string, body?: unknown) =>
    apiRequest<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),

  /**
   * DELETE request to the backend.
   */
  delete: <T = unknown>(endpoint: string) =>
    apiRequest<T>(endpoint, { method: "DELETE" }),
};