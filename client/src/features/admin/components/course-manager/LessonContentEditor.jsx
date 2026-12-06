import { useState } from "react";
import { resolveMediaUrl } from "../../../../shared/utils/mediaUrl";
import { toYoutubeEmbedUrl } from "./courseTreeUtils";

const CONTENT_TYPES = [
  {
    id: "youtube",
    title: "YouTube Video",
    desc: "Paste any YouTube link for embedded playback",
    accent: "border-[#8b7cf6] bg-[#8b7cf6]/10 text-[#a78bfa]",
  },
  {
    id: "pdf",
    title: "PDF Document",
    desc: "Upload notes or slides as a renderable PDF",
    accent: "border-[#fbbf24] bg-[#fbbf24]/10 text-[#fbbf24]",
  },
  {
    id: "text",
    title: "Simple Notes",
    desc: "Write clean markdown notes & formulas",
    accent: "border-[#34d399] bg-[#34d399]/10 text-[#34d399]",
  },
  {
    id: "tool",
    title: "Tool / Visualizer",
    desc: "Attach an interactive simulator or lab URL",
    accent: "border-[#38bdf8] bg-[#38bdf8]/10 text-[#38bdf8]",
  },
];

export default function LessonContentEditor({
  lesson,
  tools,
  uploadingPdf,
  onChange,
  onUploadPdf,
  onDelete,
}) {
  const [notesMode, setNotesMode] = useState("write"); // "write" | "preview"
  const embedUrl = toYoutubeEmbedUrl(lesson.youtubeUrl);
  const resolvedPdf = resolveMediaUrl(lesson.pdfUrl);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1d1d24] pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b7cf6]">
            Lesson Editor
          </span>
          <h3 className="mt-0.5 text-xl font-extrabold text-white">
            {lesson.title || "Untitled Lesson"}
          </h3>
        </div>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-semibold text-[#fb7185] transition hover:border-[#fb7185]/40"
        >
          Delete Lesson
        </button>
      </div>

      {/* Content Type Selector */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-[#a1a1aa]">Content Type</div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CONTENT_TYPES.map((ct) => {
            const active = lesson.contentType === ct.id;
            return (
              <button
                key={ct.id}
                type="button"
                onClick={() => onChange({ contentType: ct.id })}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? ct.accent
                    : "border-[#232329] bg-[#17171b] text-[#a1a1aa] hover:border-[#3a3a48] hover:text-white"
                }`}
              >
                <div className="text-xs font-bold">{ct.title}</div>
                <div className="mt-1 text-[11px] opacity-80">{ct.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Common Metadata */}
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-[#a1a1aa]">Lesson Title</span>
          <input
            value={lesson.title || ""}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="e.g. Voltage, Current & Resistance"
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#a1a1aa]">Duration (min)</span>
          <input
            type="number"
            min="1"
            max="300"
            value={lesson.durationMinutes || 10}
            onChange={(e) =>
              onChange({ durationMinutes: Math.max(1, Number(e.target.value) || 10) })
            }
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-[#a1a1aa]">
          Short Summary (optional)
        </span>
        <input
          value={lesson.description || ""}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Brief description shown to students"
          className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
        />
      </label>

      {/* Type-Specific Editor */}
      {lesson.contentType === "youtube" && (
        <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#a1a1aa]">YouTube Video URL</span>
            <input
              value={lesson.youtubeUrl || ""}
              onChange={(e) => onChange({ youtubeUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>

          {embedUrl ? (
            <div className="overflow-hidden rounded-xl border border-[#232329] bg-black">
              <div className="aspect-video w-full">
                <iframe
                  src={embedUrl}
                  title={lesson.title || "YouTube Preview"}
                  className="h-full w-full border-0"
                  allowFullScreen
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#232329] p-6 text-center text-xs text-[#8d8d98]">
              Paste a valid YouTube link (`youtube.com/watch?v=...`, `youtu.be/...`, or `shorts/...`) to preview here.
            </div>
          )}
        </div>
      )}

      {lesson.contentType === "pdf" && (
        <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-white">Upload PDF File</div>
              <div className="text-[11px] text-[#8d8d98]">
                Max 6 MB. Students can view it inline or open in a new tab.
              </div>
            </div>
            <label className="cursor-pointer rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90">
              {uploadingPdf ? "Uploading…" : lesson.pdfUrl ? "Replace PDF" : "Choose PDF"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                disabled={uploadingPdf}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadPdf(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          {resolvedPdf ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232329] bg-[#111114] px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[#fbbf24]">
                  {lesson.pdfFileName || "Uploaded Document.pdf"}
                </div>
                <div className="text-[11px] text-[#8d8d98]">Ready for students</div>
              </div>
              <a
                href={resolvedPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#232329] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#fbbf24]"
              >
                Preview PDF ↗
              </a>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#232329] p-6 text-center text-xs text-[#8d8d98]">
              No PDF uploaded yet.
            </div>
          )}
        </div>
      )}

      {lesson.contentType === "text" && (
        <div className="space-y-3 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-white">Simple Notes Content</div>
              <div className="text-[11px] text-[#8d8d98]">
                Supports <code className="text-[#d4d4de]">## Heading</code>,{" "}
                <code className="text-[#d4d4de]">**bold**</code>,{" "}
                <code className="text-[#d4d4de]">- bullets</code>,{" "}
                <code className="text-[#d4d4de]">1. steps</code>, and formulas like{" "}
                <code className="text-[#34d399]">V = I * R</code>.
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-[#232329] bg-[#111114] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setNotesMode("write")}
                className={`rounded-md px-3 py-1 font-semibold ${
                  notesMode === "write" ? "bg-[#232329] text-white" : "text-[#8d8d98]"
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setNotesMode("preview")}
                className={`rounded-md px-3 py-1 font-semibold ${
                  notesMode === "preview" ? "bg-[#232329] text-white" : "text-[#8d8d98]"
                }`}
              >
                Preview
              </button>
            </div>
          </div>

          {notesMode === "write" ? (
            <textarea
              rows={10}
              value={lesson.textContent || ""}
              onChange={(e) => onChange({ textContent: e.target.value })}
              placeholder={"## Ohm's Law\n\nV = I * R\n\n- **V (Voltage):** Measured in Volts (V)\n- **I (Current):** Measured in Amperes (A)"}
              className="w-full rounded-xl border border-[#232329] bg-[#111114] p-3.5 font-mono text-xs leading-relaxed text-white outline-none focus:border-[#8b7cf6]"
            />
          ) : (
            <div className="min-h-[200px] whitespace-pre-wrap rounded-xl border border-[#232329] bg-[#111114] p-4 text-sm leading-relaxed text-[#d4d4de]">
              {lesson.textContent?.trim() || "Nothing written yet."}
            </div>
          )}
        </div>
      )}

      {lesson.contentType === "tool" && (
        <div className="space-y-4 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
          {tools.length > 0 && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#a1a1aa]">
                Pick from Platform Tools
              </span>
              <select
                value=""
                onChange={(e) => {
                  const picked = tools.find((t) => t.id === e.target.value);
                  if (picked) {
                    onChange({
                      toolTitle: picked.name,
                      toolUrl: picked.url || `/dashboard/tools/${picked.slug}`,
                    });
                  }
                }}
                className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
              >
                <option value="">-- Select an existing tool --</option>
                {tools.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#a1a1aa]">
                Visualizer / Tool Title
              </span>
              <input
                value={lesson.toolTitle || ""}
                onChange={(e) => onChange({ toolTitle: e.target.value })}
                placeholder="e.g. EC Simulator Lab"
                className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#a1a1aa]">
                Tool / Simulator URL
              </span>
              <input
                value={lesson.toolUrl || ""}
                onChange={(e) => onChange({ toolUrl: e.target.value })}
                placeholder="Leave blank for built-in Circuit Lab, or paste URL"
                className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
              />
            </label>
          </div>
          <p className="text-[11px] text-[#8d8d98]">
            Tip: Leave URL empty to use the built-in interactive Series/Parallel Circuit Lab automatically.
          </p>
        </div>
      )}
    </div>
  );
}
