const configuredApiBase = import.meta.env.VITE_API_URL?.trim();
const API_BASE = (
  configuredApiBase ||
  (import.meta.env.DEV ? "http://localhost:8080/api/v1" : "")
).replace(/\/$/, "");
const REQUEST_TIMEOUT_MS = 15_000;

function getToken() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem("finsight_token");
}

export async function api(path, options = {}) {
  if (!API_BASE) {
    throw new Error("The service endpoint has not been configured.");
  }
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The request timed out. Please try again.");
    }
    throw new Error("FinSight is temporarily unreachable. Please try again.");
  } finally {
    window.clearTimeout(timer);
  }

  if (response.status === 401 && token) {
    window.dispatchEvent(new CustomEvent("finsight:session-expired"));
  }

  if (!response.ok) {
    let error;
    try {
      error = await response.json();
    } catch {
      error = { message: "The server returned an unreadable response." };
    }
    const fieldErrors = error.fieldErrors || {};
    const fieldMessage = Object.values(fieldErrors)[0];
    const message =
      (error.message === "Validation failed" && fieldMessage
        ? fieldMessage
        : error.message) ||
      fieldMessage ||
      `Request failed (${response.status})`;
    const requestError = new Error(message);
    requestError.status = response.status;
    requestError.fieldErrors = fieldErrors;
    throw requestError;
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  return response.blob();
}

export const http = {
  get: (path) => api(path),
  post: (path, body) =>
    api(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) =>
    api(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: (path) => api(path, { method: "DELETE" }),
};

export async function downloadTransactions(query = "") {
  const blob = await api(`/transactions/export${query}`);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finsight-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}
