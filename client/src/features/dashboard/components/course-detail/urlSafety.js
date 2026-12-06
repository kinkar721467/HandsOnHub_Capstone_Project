/**
 * Validates URLs rendered into anchors or iframes so unsafe schemes
 * like `javascript:`, `vbscript:`, or protocol-relative `//` are blocked.
 */
export function isSafeMediaUrl(raw = "") {
  const s = String(raw || "").trim();
  if (!s) return false;
  if (s.startsWith("/") && !s.startsWith("//")) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isExternalHttpUrl(raw = "") {
  try {
    const parsed = new URL(String(raw || "").trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
