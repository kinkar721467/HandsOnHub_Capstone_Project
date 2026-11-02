import { useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";

/* ── reusable field wrappers ────────────────────────────── */
function Label({ children }) {
  return (
    <p className="text-[12px] font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.55)" }}>
      {children}
    </p>
  );
}

function Input({ placeholder, value, onChange, type = "text" }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none
                 transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    />
  );
}

function Select({ placeholder, options = [], value, onChange }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2.5 text-sm rounded-xl outline-none appearance-none
                   transition-all duration-200 focus:ring-2 focus:ring-purple-500/30 cursor-pointer"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: value ? "#fff" : "rgba(255,255,255,0.3)",
        }}
      >
        <option value="" disabled style={{ background: "#1a1232", color: "rgba(255,255,255,0.4)" }}>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} style={{ background: "#1a1232", color: "#fff" }}>
            {o}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h3 className="text-white font-semibold text-[15px] mb-4">{children}</h3>
  );
}

/* ════════════════════════════════════════════════════════════
   BASIC INFORMATION TAB
════════════════════════════════════════════════════════════ */
export default function BasicInformation() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.username ?? "",
    nickName: "",
    gender: "",
    country: "",
    language: "",
    timezone: "",
    school: "",
    degree: "",
    branch: "",
    gradYear: "",
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const initials = user?.username?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <div className="flex flex-col gap-6">

      {/* ── Profile banner + avatar ──────────────────────────── */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{ background: "linear-gradient(135deg,#6d28d9 0%,#a855f7 45%,#ec4899 80%,#f97316 100%)", minHeight: 100 }}
      >
        {/* Edit button */}
        <button
          className="absolute top-3 right-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium
                     transition-all duration-200 hover:bg-white/20"
          style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff" }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit
        </button>

        {/* Avatar */}
        <div className="absolute -bottom-8 left-6">
          <div className="relative">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-16 h-16 rounded-full object-cover"
                style={{ border: "3px solid #1a1232" }}
              />
            ) : (
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)", border: "3px solid #1a1232" }}
              >
                {initials}
              </div>
            )}
            {/* Camera icon */}
            <button
              className="absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center"
              style={{ background: "#7c3aed", border: "2px solid #1a1232" }}
            >
              <svg width="9" height="9" viewBox="0 0 24 24" fill="white">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Name + email (below banner) */}
      <div className="pt-5 pl-2">
        <p className="text-white font-bold text-[16px]">{user?.username ?? "—"}</p>
        <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>{user?.email ?? "—"}</p>
      </div>

      {/* ── Basic Details ──────────────────────────────────── */}
      <div>
        <SectionTitle>Basic Details</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Full Name</Label>
            <Input placeholder="Your First Name" value={form.fullName} onChange={set("fullName")} />
          </div>
          <div>
            <Label>Nick Name</Label>
            <Input placeholder="Your Nick Name" value={form.nickName} onChange={set("nickName")} />
          </div>
          <div>
            <Label>Gender</Label>
            <Select placeholder="Select Gender" options={["Male", "Female", "Other", "Prefer not to say"]}
              value={form.gender} onChange={set("gender")} />
          </div>
          <div>
            <Label>Country</Label>
            <Select placeholder="Select Country" options={["India", "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Other"]}
              value={form.country} onChange={set("country")} />
          </div>
          <div>
            <Label>Language</Label>
            <Select placeholder="Select Language" options={["English", "Hindi", "Spanish", "French", "German", "Chinese", "Japanese", "Other"]}
              value={form.language} onChange={set("language")} />
          </div>
          <div>
            <Label>Time Zone</Label>
            <Select placeholder="Select Time Zone"
              options={["UTC+5:30 (IST)", "UTC+0:00 (GMT)", "UTC-5:00 (EST)", "UTC-8:00 (PST)", "UTC+1:00 (CET)", "UTC+8:00 (CST)"]}
              value={form.timezone} onChange={set("timezone")} />
          </div>
        </div>
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Educational Details ────────────────────────────── */}
      <div>
        <SectionTitle>Educational Details</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label>School / College / University</Label>
            <Input placeholder="Your School / College / University Name" value={form.school} onChange={set("school")} />
          </div>
          <div>
            <Label>Degree</Label>
            <Select placeholder="Select Degree" options={["B.Tech", "B.Sc", "BCA", "M.Tech", "M.Sc", "MCA", "MBA", "PhD", "Other"]}
              value={form.degree} onChange={set("degree")} />
          </div>
          <div>
            <Label>Branch</Label>
            <Select placeholder="Select Branch"
              options={["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Chemical", "Other"]}
              value={form.branch} onChange={set("branch")} />
          </div>
          <div>
            <Label>Year of Graduation</Label>
            <Select placeholder="Select Year"
              options={["2024", "2025", "2026", "2027", "2028", "2029", "2030"]}
              value={form.gradYear} onChange={set("gradYear")} />
          </div>
        </div>
      </div>

      {/* ── Save button ────────────────────────────────────── */}
      <div className="flex justify-end pt-2 pb-2">
        <button
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200
                     hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
        >
          Save Changes
        </button>
      </div>

    </div>
  );
}
