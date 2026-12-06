import { useRef, useState } from "react";
import Card from "../../../shared/components/Card";

export default function ResumeAutoFillBanner({
  fileName,
  hasCvFile = false,
  parsing,
  hasParsedOnce,
  audit,
  highlightUpload = false,
  onFileUpload,
  onViewCv,
  onClearResume,
  onJumpToTab,
  onSaveAll,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file) onFileUpload(file);
  };

  const missingRequired = audit.missingFields.filter((f) => f.required);
  const missingOptional = audit.missingFields.filter((f) => !f.required);

  return (
    <Card
      className="overflow-hidden"
      style={
        highlightUpload
          ? {
              border: "1px solid rgba(139,124,246,0.5)",
              boxShadow: "0 0 0 1px rgba(139,124,246,0.25), inset 0 1px 0 rgba(255,255,255,0.08)",
            }
          : {}
      }
    >
      <div className="flex flex-col gap-4">
        {/* Top Header + Upload Trigger */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#fff",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <path d="M12 18v-6" />
                <path d="m9 15 3-3 3 3" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-white font-semibold text-[15px]">
                  Auto-fill from CV / Resume
                </h2>
                {fileName && (
                  <span
                    className="text-[11px] px-2 py-0.5 rounded-full font-medium"
                    style={{
                      background: "rgba(34,197,94,0.14)",
                      border: "1px solid rgba(34,197,94,0.3)",
                      color: "#4ade80",
                    }}
                  >
                    {fileName}
                  </span>
                )}
              </div>
              <p
                className="text-[12px] mt-0.5"
                style={{ color: "rgba(255,255,255,0.48)" }}
              >
                Upload your resume to auto-fill profile fields. Any details not
                detected can be added manually below.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {fileName && hasCvFile && onViewCv && (
              <button
                type="button"
                onClick={onViewCv}
                className="px-3 py-2 rounded-xl text-xs font-medium transition-colors hover:bg-white/10 cursor-pointer"
                style={{
                  color: "rgba(255,255,255,0.85)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                View CV
              </button>
            )}
            {fileName && (
              <button
                type="button"
                onClick={onClearResume}
                className="px-3 py-2 rounded-xl text-xs font-medium transition-colors hover:bg-white/10"
                style={{
                  color: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              disabled={parsing}
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{
                background: "#ffffff",
                color: "#09090b",
              }}
            >
              {parsing
                ? "Parsing CV..."
                : fileName
                ? "Re-upload CV"
                : "Upload CV / Resume"}
            </button>
          </div>
        </div>

        {/* Drag & Drop Zone (compact when already uploaded, full when empty) */}
        {!fileName && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className="flex flex-col sm:flex-row items-center justify-center gap-2 rounded-xl py-4 px-4 cursor-pointer transition-all duration-200"
            style={{
              border: dragActive
                ? "1.5px dashed rgba(255,255,255,0.45)"
                : "1.5px dashed rgba(255,255,255,0.14)",
              background: dragActive
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.02)",
            }}
          >
            <span
              className="text-xs font-medium"
              style={{ color: "rgba(255,255,255,0.72)" }}
            >
              {parsing
                ? "Extracting details from your resume..."
                : "Drag & drop your CV here, or click to browse"}
            </span>
            <span
              className="text-[11px]"
              style={{ color: "rgba(255,255,255,0.38)" }}
            >
              PDF only (max 5 MB)
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {/* Auto-Fill & Manual Completion Status */}
        {(hasParsedOnce || fileName) && (
          <div
            className="rounded-xl p-4 flex flex-col gap-3.5"
            style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {/* Progress Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-semibold text-white">
                  Profile Completeness: {audit.percent}%
                </span>
                <span
                  className="text-[11px]"
                  style={{ color: "#4ade80" }}
                >
                  {audit.filledFields.length} filled
                </span>
                {audit.missingFields.length > 0 ? (
                  <span
                    className="text-[11px]"
                    style={{ color: "#fbbf24" }}
                  >
                    {audit.missingFields.length} need manual input
                  </span>
                ) : (
                  <span
                    className="text-[11px]"
                    style={{ color: "#4ade80" }}
                  >
                    All key fields completed
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSaveAll}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    background: "rgba(34,197,94,0.16)",
                    border: "1px solid rgba(34,197,94,0.35)",
                    color: "#4ade80",
                  }}
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors hover:bg-white/10 cursor-pointer"
                  style={{ color: "rgba(255,255,255,0.6)" }}
                >
                  {expanded ? "Hide details" : "Show details"}
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${audit.percent}%`,
                  background:
                    audit.percent === 100
                      ? "#22c55e"
                      : "linear-gradient(90deg, #34d399, #fbbf24)",
                }}
              />
            </div>

            {expanded && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Missing / Manual Input Section */}
                <div className="flex flex-col gap-2">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: "#fbbf24" }}
                  >
                    Not auto-filled — add manually (click to jump)
                  </p>
                  {audit.missingFields.length === 0 ? (
                    <p
                      className="text-xs"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                    >
                      Everything looks complete! Review tabs below and save.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {[...missingRequired, ...missingOptional].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => onJumpToTab(item.tabId)}
                          title={`Go to ${item.tabLabel} to add ${item.label}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all hover:scale-[1.02] cursor-pointer"
                          style={{
                            background: item.required
                              ? "rgba(239,68,68,0.12)"
                              : "rgba(245,158,11,0.12)",
                            border: item.required
                              ? "1px solid rgba(239,68,68,0.32)"
                              : "1px solid rgba(245,158,11,0.28)",
                            color: item.required ? "#fca5a5" : "#fde68a",
                          }}
                        >
                          <span>+ {item.label}</span>
                          <span style={{ opacity: 0.65 }}>
                            ({(item.tabLabel || "Profile").split(" ")[0]})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Auto-Filled Section */}
                <div className="flex flex-col gap-2">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: "#4ade80" }}
                  >
                    Auto-filled details
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {audit.filledFields.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onJumpToTab(item.tabId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors hover:bg-white/10 cursor-pointer"
                        style={{
                          background: "rgba(34,197,94,0.1)",
                          border: "1px solid rgba(34,197,94,0.25)",
                          color: "#86efac",
                        }}
                      >
                        <span>✓</span>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
