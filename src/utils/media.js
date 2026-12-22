const API = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function normalizeUploadPath(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  try {
    const parsed = new URL(raw);
    if (/^https?:$/i.test(parsed.protocol)) {
      const marker = parsed.pathname.match(/\/(?:public\/)?uploads\/(.+)$/i);
      if (
        marker &&
        (["localhost", "127.0.0.1"].includes(parsed.hostname) ||
          /cinemataket/i.test(parsed.pathname))
      ) {
        return `/CinemaTaket/Backend/public/uploads/${marker[1]}${parsed.search}${parsed.hash}`;
      }
      return `${parsed.origin}${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // The value is relative or a local upload path.
  }

  const normalized = raw.replace(/\\/g, "/");
  const marker = normalized.match(/\/(?:public\/)?uploads\/(.+)$/i);
  if (marker) {
    return `/CinemaTaket/Backend/public/uploads/${marker[1]}`;
  }
  return normalized;
}

export function mediaUrl(value, fallback = "") {
  const raw = normalizeUploadPath(String(value || "").trim());
  if (!raw) return fallback;

  if (/^https?:/i.test(raw)) {
    try {
      const url = new URL(raw);
      const apiUrl = new URL(API);
      return `${apiUrl.origin}${url.pathname}${url.search}${url.hash}`;
    } catch {
      return raw;
    }
    return raw;
  }

  if (/^(data:|blob:)/i.test(raw)) return raw;

  const normalized = raw.replace(/\\/g, "/");

  if (normalized.startsWith("/")) {
    try {
      return new URL(normalized, API || window.location.origin).toString();
    } catch {
      return normalized;
    }
  }

  return normalized;
}
