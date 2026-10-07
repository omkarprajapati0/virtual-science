const TOKEN_KEY = "virtual-science-lab-token";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token) {
  if (typeof token !== "string" || !token.trim()) {
    throw new Error("The server did not return a valid login session. Please try again.");
  }
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    throw new Error("Your browser could not save this login. Allow site storage, then try again.");
  }
  window.dispatchEvent(new Event("auth-changed"));
}

export function clearToken() {
  try { window.localStorage.removeItem(TOKEN_KEY); } catch { /* Storage may be disabled. */ }
  window.dispatchEvent(new Event("auth-changed"));
}

export function subscribeAuth(listener) {
  const onStorage = (event) => {
    if (event.key === TOKEN_KEY || event.key === null) listener();
  };
  window.addEventListener("auth-changed", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("auth-changed", listener);
    window.removeEventListener("storage", onStorage);
  };
}
