import { useEffect, useState } from "react";
import Modal from "../../../shared/components/Modal";
import Button from "../../../shared/components/Button";

const PRESET_CATEGORIES = ["Electronics", "Coding", "AI & ML", "Web Dev", "Mathematics", "Utilities"];
const ICON_OPTIONS = [
  { value: "circuit", label: "Circuit / Hardware" },
  { value: "compiler", label: "Code / Compiler" },
  { value: "dsa", label: "DSA / Analytics" },
  { value: "regex", label: "Search / Regex" },
  { value: "git", label: "Git / Version Control" },
  { value: "resume", label: "Docs / Resume" },
  { value: "zap", label: "Fast / Automation" },
  { value: "clock", label: "Timer / Productivity" },
];

const INITIAL_FORM = {
  title: "",
  description: "",
  category: "Electronics",
  customCategory: "",
  url: "",
  launchMode: "embed",
  status: "live",
  icon: "circuit",
  tags: "",
  isFeatured: false,
  order: 0,
};

export default function AdminToolModal({ open, initialTool, categories = [], onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const mergedCategories = Array.from(new Set([...PRESET_CATEGORIES, ...categories])).filter(Boolean);

  useEffect(() => {
    if (!open) return;
    setErr("");
    if (initialTool) {
      const catInPreset = mergedCategories.includes(initialTool.category);
      setForm({
        title: initialTool.title || "",
        description: initialTool.description || "",
        category: catInPreset ? initialTool.category : "__custom__",
        customCategory: catInPreset ? "" : initialTool.category || "",
        url: initialTool.url || "",
        launchMode: initialTool.launchMode || "embed",
        status: initialTool.status || "live",
        icon: initialTool.icon || "circuit",
        tags: Array.isArray(initialTool.tags) ? initialTool.tags.join(", ") : "",
        isFeatured: Boolean(initialTool.isFeatured),
        order: Number(initialTool.order || 0),
      });
    } else {
      setForm(INITIAL_FORM);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTool]);

  const resolvedCategory =
    form.category === "__custom__" ? form.customCategory.trim() : form.category.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!form.title.trim()) {
      setErr("Tool title is required.");
      return;
    }
    if (!resolvedCategory) {
      setErr("Please choose or enter a category.");
      return;
    }
    const cleanUrl = form.url.trim();
    if (form.status === "live" && form.launchMode !== "internal" && !cleanUrl) {
      setErr("A valid https:// URL is required when status is Live.");
      return;
    }
    if (cleanUrl) {
      try {
        const parsed = new URL(cleanUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setErr("URL must start with http:// or https://");
          return;
        }
      } catch {
        setErr("Please enter a valid URL (e.g. https://hands-on-hub-electronics.vercel.app/).");
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: resolvedCategory,
      url: cleanUrl,
      launchMode: form.launchMode,
      status: form.status,
      icon: form.icon,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      isFeatured: Boolean(form.isFeatured),
      order: Number(form.order || 0),
    };

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (error) {
      setErr(error?.response?.data?.message || error?.message || "Failed to save tool.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialTool ? `Edit Tool — ${initialTool.title}` : "Add New Tool"}
      as="form"
      panelClassName="md md-wide"
      onSubmit={handleSubmit}
    >
      {err && (
        <div
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            background: "rgba(251, 113, 133, 0.14)",
            border: "1px solid rgba(251, 113, 133, 0.35)",
            color: "#fb7185",
            fontSize: 13,
          }}
        >
          {err}
        </div>
      )}

      <label>
        Tool Name
        <input
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          placeholder="e.g. EC Simulator"
          required
        />
      </label>

      <label>
        Description
        <input
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          placeholder="Short summary of what this tool helps students do"
        />
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label>
          Category
          <select
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
          >
            {mergedCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__custom__">+ Custom category…</option>
          </select>
        </label>

        <label>
          Icon
          <select
            value={form.icon}
            onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {form.category === "__custom__" && (
        <label>
          Custom Category Name
          <input
            value={form.customCategory}
            onChange={(e) => setForm((p) => ({ ...p, customCategory: e.target.value }))}
            placeholder="e.g. Robotics"
            required
          />
        </label>
      )}

      <label>
        Tool Link (URL) {form.launchMode === "internal" ? "(optional for built-in)" : ""}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            style={{ flex: 1 }}
            value={form.url}
            onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
            placeholder="https://hands-on-hub-electronics.vercel.app/"
          />
          {form.url.trim().startsWith("http") && (
            <a
              href={form.url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="ghost"
              style={{ padding: "8px 12px", fontSize: 12, textDecoration: "none", flex: "none" }}
            >
              Test ↗
            </a>
          )}
        </div>
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label>
          How it Opens
          <select
            value={form.launchMode}
            onChange={(e) => setForm((p) => ({ ...p, launchMode: e.target.value }))}
          >
            <option value="embed">Embed in Dashboard</option>
            <option value="external">Open in New Tab</option>
            <option value="internal">Built-in Component</option>
          </select>
        </label>

        <label>
          Status
          <select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="live">Live</option>
            <option value="stopped">Stopped (Under Maintenance)</option>
            <option value="coming_soon">Coming Soon</option>
          </select>
        </label>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
        <label>
          Tags (comma-separated)
          <input
            value={form.tags}
            onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
            placeholder="Circuit, Visualizer, Hardware"
          />
        </label>

        <label>
          Sort Order
          <input
            type="number"
            min={0}
            value={form.order}
            onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value || 0) }))}
          />
        </label>
      </div>

      <label className="md-check">
        <input
          type="checkbox"
          checked={form.isFeatured}
          onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
        />
        <span>Feature this tool on the Tools Hub</span>
      </label>

      <div className="bar" style={{ justifyContent: "flex-end", marginTop: 6 }}>
        <Button variant="admin-ghost" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="admin" disabled={saving}>
          {saving ? "Saving..." : initialTool ? "Save Changes" : "Create Tool"}
        </Button>
      </div>
    </Modal>
  );
}
