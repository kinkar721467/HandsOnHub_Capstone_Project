const COLORS = ["#8b7cf6", "#38bdf8", "#34d399", "#fb7185", "#f59e0b", "#ec4899"];

export function avatarColor(name = "") {
  const sum = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length];
}

export function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((x) => x[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export function formatNum(n = 0) {
  return Number(n).toLocaleString("en-IN");
}

export function formatJoinedDate(iso) {
  if (!iso) return "Today";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function mapApiUser(u) {
  return {
    id: u._id,
    name: u.username || u.email?.split("@")[0] || "User",
    email: u.email,
    college: u.college || "—",
    solved: u.solved ?? 0,
    plan: u.plan || "Free",
    status: u.status || "Active",
    role: u.role || "user",
    verified: Boolean(u.verified),
    provider: u.provider || "local",
    joined: formatJoinedDate(u.createdAt),
    createdAt: u.createdAt,
  };
}
