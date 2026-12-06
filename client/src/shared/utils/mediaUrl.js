const API_ORIGIN = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api")
).replace(/\/api\/?$/, "");

export function resolveMediaUrl(src) {
  if (!src) return null;
  if (src.startsWith("data:") || /^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/")) return `${API_ORIGIN}${src}`;
  return src;
}
