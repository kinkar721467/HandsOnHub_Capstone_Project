import { useState } from "react";

const COLOR_PRESETS = ["#7c3aed", "#111827", "#be185d", "#0d9488", "#2563eb", "#d97706"];

export default function AdminJobModal({ initialJob, onClose, onSave }) {
  const isEdit = Boolean(initialJob?.id);
  const [form, setForm] = useState({
    role: initialJob?.role || "",
    co: initialJob?.co || "",
    l: initialJob?.l || "",
    c: initialJob?.c || "#7c3aed",
    loc: initialJob?.loc || "Bengaluru",
    mode: initialJob?.mode || "Hybrid",
    type: initialJob?.type || "Full-time",
    lpa: initialJob?.lpa || "18–28",
    exp: initialJob?.exp || "0–2 yrs",
    desc: initialJob?.desc || "",
    respText: Array.isArray(initialJob?.resp) ? initialJob.resp.join("\n") : "",
    reqText: Array.isArray(initialJob?.req) ? initialJob.req.join(", ") : "",
    niceText: Array.isArray(initialJob?.nice) ? initialJob.nice.join(", ") : "",
    status: initialJob?.status || "Published",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role.trim() || !form.co.trim()) return;
    setSaving(true);
    try {
      const payload = {
        role: form.role.trim(),
        co: form.co.trim(),
        l: (form.l.trim() || form.co.trim().slice(0, 2)).slice(0, 4),
        c: form.c,
        loc: form.loc.trim() || "Bengaluru",
        mode: form.mode,
        type: form.type,
        lpa: form.lpa.trim() || "12–24",
        exp: form.exp.trim() || "0–2 yrs",
        desc: form.desc.trim(),
        resp: form.respText
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean),
        req: form.reqText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        nice: form.niceText
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        status: form.status,
      };
      await onSave(payload, initialJob?.id || null);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#232329] bg-[#111114] p-6 text-[#f5f5f7] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#232329] pb-3">
          <h3 className="text-lg font-extrabold text-white">
            {isEdit ? "Edit Job Profile" : "Add New Job Profile"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-[#8d8d98] hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Role Title *</span>
            <input
              required
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. Full Stack Developer"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Company *</span>
            <input
              required
              value={form.co}
              onChange={(e) => setForm((p) => ({ ...p, co: e.target.value }))}
              placeholder="e.g. PhonePe"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Logo Letters</span>
            <input
              maxLength={4}
              value={form.l}
              onChange={(e) => setForm((p) => ({ ...p, l: e.target.value }))}
              placeholder="Ph"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
          <div className="space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-[#8d8d98]">Badge Color</span>
            <div className="flex items-center gap-2 pt-1">
              {COLOR_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, c: hex }))}
                  className={`h-7 w-7 rounded-lg border-2 ${
                    form.c === hex ? "border-white scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Color ${hex}`}
                />
              ))}
            </div>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Status</span>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            >
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Location</span>
            <input
              value={form.loc}
              onChange={(e) => setForm((p) => ({ ...p, loc: e.target.value }))}
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Work Mode</span>
            <select
              value={form.mode}
              onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Salary (LPA)</span>
            <input
              value={form.lpa}
              onChange={(e) => setForm((p) => ({ ...p, lpa: e.target.value }))}
              placeholder="22–38"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">Experience</span>
            <input
              value={form.exp}
              onChange={(e) => setForm((p) => ({ ...p, exp: e.target.value }))}
              placeholder="0–2 yrs"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#8d8d98]">About the Role</span>
          <textarea
            rows={2}
            value={form.desc}
            onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))}
            placeholder="Describe the team, product, and engineering ownership..."
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] p-3 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#8d8d98]">
            What You Will Do (one responsibility per line)
          </span>
          <textarea
            rows={3}
            value={form.respText}
            onChange={(e) => setForm((p) => ({ ...p, respText: e.target.value }))}
            placeholder={"Ship features across React and Node.js\nDesign efficient schemas"}
            className="w-full rounded-xl border border-[#232329] bg-[#17171b] p-3 text-sm text-white outline-none focus:border-[#8b7cf6]"
          />
        </label>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">
              Required Skills (comma-separated)
            </span>
            <input
              value={form.reqText}
              onChange={(e) => setForm((p) => ({ ...p, reqText: e.target.value }))}
              placeholder="React, Node.js, SQL, DSA, System Design"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#8d8d98]">
              Bonus Skills (comma-separated)
            </span>
            <input
              value={form.niceText}
              onChange={(e) => setForm((p) => ({ ...p, niceText: e.target.value }))}
              placeholder="Docker, AWS, TypeScript"
              className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-sm text-white outline-none focus:border-[#8b7cf6]"
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#232329] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#232329] px-4 py-2 text-xs font-semibold text-[#8d8d98] hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !form.role.trim() || !form.co.trim()}
            className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] disabled:opacity-50"
          >
            {saving ? "Saving…" : isEdit ? "Save Job Profile" : "Create Job Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
