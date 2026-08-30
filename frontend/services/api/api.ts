// services/api/api.ts
const API_BASE_URL = "http://localhost:8080/api/v1";

export const api = async <T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;

  let token: string | null = null;

  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  // 🔥 CRITICAL: Check if body is FormData
  const isFormData = options?.body instanceof FormData;

  console.log(`🌐 [API] Request to ${endpoint}:`, {
    method: options?.method || 'GET',
    isFormData,
    hasBody: !!options?.body,
    bodyType: options?.body?.constructor?.name,
  });

  const headers: HeadersInit = {
    // 🔥 CRITICAL: ONLY set Content-Type if NOT FormData
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
    ...options?.headers,
  };

  console.log(`🌐 [API] Headers:`, headers);

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, 30000); // Increased timeout for file uploads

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
      responseData = await response.json().catch(() => null);
    } else {
      responseData = await response.text().catch(() => null);
    }

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;

      if (
        typeof responseData === "object" &&
        responseData !== null
      ) {
        const errorData = responseData as {
          message?: string;
          error?: string;
          detail?: string;
        };

        message =
          errorData.message ||
          errorData.error ||
          errorData.detail ||
          message;
      }

      if (
        typeof responseData === "string" &&
        responseData.trim()
      ) {
        message = responseData;
      }

      throw new Error(message);
    }

    return responseData as T;
  } catch (error) {
    clearTimeout(timeout);

    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "Network request timed out. The backend may be unavailable.",
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the backend. You may be offline.",
      );
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Unexpected error occurred.");
  }
};