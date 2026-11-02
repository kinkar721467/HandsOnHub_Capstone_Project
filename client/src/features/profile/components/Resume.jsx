import { useState, useRef } from "react";

function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h3 className="text-white font-semibold text-[15px]">{children}</h3>
      {sub && <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>{sub}</p>}
    </div>
  );
}

function UploadBox({ label, accept, hint, icon }) {
  const ref = useRef();
  const [file, setFile] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  return (
    <div>
      {label && <p className="text-[12px] font-medium mb-2" style={{ color: "rgba(255,255,255,0.55)" }}>{label}</p>}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => ref.current?.click()}
        className="flex flex-col items-center justify-center gap-3 rounded-2xl cursor-pointer
                   transition-all duration-200 hover:border-purple-500/50"
        style={{
          border: "2px dashed rgba(255,255,255,0.12)",
          background: "rgba(255,255,255,0.03)",
          minHeight: 140,
          padding: "24px 20px",
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}
        >
          {icon}
        </div>
        {file ? (
          <p className="text-sm text-white font-medium">{file.name}</p>
        ) : (
          <>
            <p className="text-sm font-medium text-white">Drag & drop or <span style={{ color: "#a78bfa" }}>browse</span></p>
            {hint && <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>{hint}</p>}
          </>
        )}
        <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => setFile(e.target.files[0])} />
      </div>
      {file && (
        <button onClick={() => setFile(null)} className="text-[11px] mt-1.5 transition-colors" style={{ color: "rgba(239,68,68,0.7)" }}>
          Remove
        </button>
      )}
    </div>
  );
}

export default function Resume() {
  const [links, setLinks] = useState({ linkedin: "", github: "", portfolio: "", leetcode: "" });
  const set = (key) => (e) => setLinks((l) => ({ ...l, [key]: e.target.value }));

  return (
    <div className="flex flex-col gap-6">

      {/* ── Resume Upload ─────────────────────────────────── */}
      <div>
        <SectionTitle sub="Upload your latest resume in PDF or Word format.">Resume / CV</SectionTitle>
        <UploadBox
          accept=".pdf,.doc,.docx"
          hint="PDF, DOC or DOCX — max 5 MB"
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
            </svg>
          }
        />
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Profile Photo ─────────────────────────────────── */}
      <div>
        <SectionTitle sub="Upload a professional profile photo.">Profile Photo</SectionTitle>
        <UploadBox
          accept="image/*"
          hint="PNG, JPG or WEBP — max 2 MB"
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          }
        />
      </div>

      <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />

      {/* ── Social / Portfolio Links ───────────────────────── */}
      <div>
        <SectionTitle sub="Add links to your online profiles and portfolio.">Links & Portfolio</SectionTitle>
        <div className="flex flex-col gap-4">
          {[
            { key: "linkedin",  label: "LinkedIn",        placeholder: "https://linkedin.com/in/yourprofile",   color: "#0077b5" },
            { key: "github",    label: "GitHub",           placeholder: "https://github.com/yourusername",        color: "#a78bfa" },
            { key: "portfolio", label: "Portfolio Website",placeholder: "https://yourportfolio.com",              color: "#34d399" },
            { key: "leetcode",  label: "LeetCode",         placeholder: "https://leetcode.com/u/yourusername",    color: "#f59e0b" },
          ].map(({ key, label, placeholder, color }) => (
            <div key={key}>
              <p className="text-[12px] font-medium mb-1.5" style={{ color: "rgba(255,255,255,0.55)" }}>{label}</p>
              <div className="relative">
                <input
                  type="url"
                  placeholder={placeholder}
                  value={links[key]}
                  onChange={set(key)}
                  className="w-full pl-4 pr-10 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none
                             transition-all duration-200 focus:ring-2 focus:ring-purple-500/30"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                />
                {links[key] && (
                  <a href={links[key]} target="_blank" rel="noreferrer"
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                    style={{ color }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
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
