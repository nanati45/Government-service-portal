// services/api/api.ts
const API_BASE_URL = "http://localhost:8080/api/v1";

interface ApiRequestInit extends RequestInit {
  timeout?: number;
}

export const api = async <T>(
  endpoint: string,
  options?: ApiRequestInit,
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;

  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  const isFormData = options?.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> || {}),
  };

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  } else {
    delete headers["Content-Type"];
  }

  const controller = new AbortController();
  const requestTimeout = options?.timeout ?? 60000;

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, requestTimeout);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    console.log(`🌐 [API] Response status:`, response.status);

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type") || "";
    let responseData: unknown = null;

    if (contentType.includes("application/json")) {
      try {
        responseData = await response.json();
      } catch {
        responseData = await response.text();
      }
    } else {
      responseData = await response.text();
    }

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;

      if (typeof responseData === "object" && responseData !== null) {
        const errorData = responseData as {
          message?: string;
          error?: string;
          detail?: string;
        };
        message = errorData.message || errorData.error || errorData.detail || message;
      }

      if (typeof responseData === "string" && responseData.trim()) {
        message = responseData;
      }

      throw new Error(message);
    }

    return responseData as T;
  } catch (error) {
    clearTimeout(timeout);

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Request timed out. The server may be unavailable.");
    }

    if (error instanceof TypeError) {
      throw new Error("Unable to connect to the server. Please check your internet connection.");
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("An unexpected error occurred.");
  }
};