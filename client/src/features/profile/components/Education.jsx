import { useState } from "react";

function Label({ children }) {
  return <p className="text-[12px] font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.55)" }}>{children}</p>;
}

function Input({ placeholder, value, onChange }) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none
                 transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
    />
  );
}

function Select({ placeholder, options = [], value, onChange }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2.5 text-sm rounded-xl outline-none appearance-none cursor-pointer
                   transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: value ? "#fff" : "rgba(255,255,255,0.3)",
        }}
      >
        <option value="" disabled style={{ background: "#1a1232", color: "rgba(255,255,255,0.4)" }}>{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} style={{ background: "#1a1232", color: "#fff" }}>{o}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="6 9 12 15 18 9" /></svg>
      </span>
    </div>
  );
}

function Textarea({ placeholder, value, onChange, rows = 4 }) {
  return (
    <textarea
      rows={rows}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none resize-none
                 transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
    />
  );
}

function SectionTitle({ children }) {
  return <h3 className="text-white font-semibold text-[15px] mb-4">{children}</h3>;
}

export default function Education() {
  const [form, setForm] = useState({
    school: "", degree: "", branch: "", gradYear: "",
    skills: "", bio: "", interests: "",
    cert1: "", cert2: "", cert3: "",
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="flex flex-col gap-6">

      {/* ── Academic Info ─────────────────────────────────── */}
      <div>
        <SectionTitle>Academic Information</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label>School / College / University</Label>
            <Input placeholder="Your School / College / University Name" value={form.school} onChange={set("school")} />
          </div>
          <div>
            <Label>Degree</Label>
            <Select placeholder="Select Degree"
              options={["B.Tech", "B.Sc", "BCA", "M.Tech", "M.Sc", "MCA", "MBA", "PhD", "Diploma", "Other"]}
              value={form.degree} onChange={set("degree")} />
          </div>
          <div>
            <Label>Branch / Specialization</Label>
            <Select placeholder="Select Branch"
              options={["Computer Science", "Information Technology", "Electronics & Communication", "Electrical", "Mechanical", "Civil", "Chemical", "Data Science", "AI & ML", "Other"]}
              value={form.branch} onChange={set("branch")} />
          </div>
          <div>
            <Label>Year of Graduation</Label>
            <Select placeholder="Select Year"
              options={["2022", "2023", "2024", "2025", "2026", "2027", "2028", "2029", "2030"]}
              value={form.gradYear} onChange={set("gradYear")} />
          </div>
          <div>
            <Label>Current Status</Label>
            <Select placeholder="Select Status"
              options={["Student", "Graduate", "Post Graduate", "Working Professional", "Freelancer"]}
              value={form.interests} onChange={set("interests")} />
          </div>
        </div>
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Skills & Bio ──────────────────────────────────── */}
      <div>
        <SectionTitle>Skills & About</SectionTitle>
        <div className="flex flex-col gap-4">
          <div>
            <Label>Technical Skills <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>(comma separated)</span></Label>
            <Input placeholder="e.g. JavaScript, React, Node.js, Python..." value={form.skills} onChange={set("skills")} />
          </div>
          <div>
            <Label>Bio / About Me</Label>
            <Textarea placeholder="Write a short bio about yourself..." value={form.bio} onChange={set("bio")} rows={4} />
          </div>
        </div>
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Certifications ────────────────────────────────── */}
      <div>
        <SectionTitle>Certifications</SectionTitle>
        <div className="flex flex-col gap-3">
          {[
            { key: "cert1", label: "Certification 1" },
            { key: "cert2", label: "Certification 2" },
            { key: "cert3", label: "Certification 3" },
          ].map(({ key, label }) => (
            <div key={key}>
              <Label>{label}</Label>
              <Input placeholder="Certificate name / link" value={form[key]} onChange={set(key)} />
            </div>
          ))}
          <button
            className="self-start flex items-center gap-1.5 text-xs font-medium mt-1 transition-colors duration-200"
            style={{ color: "#a78bfa" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add More
          </button>
        </div>
      </div>

      {/* Save */}
      <div className="flex justify-end pt-2 pb-2">
        <button
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
