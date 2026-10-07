import { clearToken, getToken } from "./authStorage.js";

const API_BASE_URL =
  (import.meta.env?.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  if (typeof window !== 'undefined' && window.location?.hostname?.endsWith('.github.io') && !/^https:\/\//.test(API_BASE_URL)) {
    throw new Error('Accounts are not connected on this website yet. Use the updated app link provided by the app owner.');
  }
  const { timeoutMs = 30000, signal, ...requestOptions } = options;
  const headers = new Headers(options.headers || {});
  headers.set("content-type", "application/json");
  const publicAuth = /^\/auth\/(login|register)(\?|$)/.test(path);
  const token = publicAuth ? null : getToken();
  if (token) headers.set("authorization", `Bearer ${token}`);

  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort(signal?.reason);
  if (signal?.aborted) abort();
  else signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);

  try {
    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...requestOptions,
        headers,
        signal: controller.signal,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new Error(timedOut
        ? "The server took too long to respond. Please try again."
        : "Cannot connect to the server. Check your internet connection and try again.");
    }
    let body;
    try {
      body = await response.json();
    } catch (error) {
      if (signal?.aborted) throw error;
      if (timedOut) throw new Error("The server took too long to respond. Please try again.");
      throw new Error(response.status === 502 || response.status === 503 || response.status === 504
        ? 'The account server is temporarily unavailable. Please wait a moment and try again.'
        : 'The app reached a website instead of the account server. Please use the updated app link or contact the app owner.');
    }
    if (!response.ok) {
      const error = new Error(typeof body?.error === "string" ? body.error : `The server could not complete this request (${response.status}). Please try again.`);
      error.status = response.status;
      // Never invalidate a newer login because an older request finished late.
      if (response.status === 401 && body?.success === false && token && getToken() === token) clearToken();
      throw error;
    }
    if (!body || body.success !== true) {
      throw new Error("The server returned an unexpected response. Please try again; the API may be unavailable.");
    }
    return body;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}
