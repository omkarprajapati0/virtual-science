// randomUUID is unavailable on some HTTP LAN previews used by the mobile shell.
export const submissionId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
