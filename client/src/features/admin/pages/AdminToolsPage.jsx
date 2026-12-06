import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import AdminToolModal from "../components/AdminToolModal";
import Modal from "../../../shared/components/Modal";
import {
  createAdminToolApi,
  deleteAdminToolApi,
  listAdminToolsApi,
  updateAdminToolApi,
  updateAdminToolStatusApi,
} from "../api/admin.api";

const STATUS_META = {
  live: { label: "Live", pill: "p-Active" },
  stopped: { label: "Stopped", pill: "p-Pending" },
  coming_soon: { label: "Coming Soon", pill: "p-Closed" },
};

const LAUNCH_LABELS = {
  embed: "Embedded",
  external: "New Tab",
  internal: "Built-in",
};

export default function AdminToolsPage() {
  const { showToast } = useAdmin();
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState(null);
  const [previewTool, setPreviewTool] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("All");

  const loadTools = useCallback(async (notify = false) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await listAdminToolsApi();
      setTools(Array.isArray(data?.data) ? data.data : []);
      if (notify) showToast("Tools refreshed");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load tools.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  const categories = useMemo(
    () => Array.from(new Set(tools.map((t) => t.category).filter(Boolean))),
    [tools]
  );

  const counts = useMemo(() => {
    let live = 0;
    let stopped = 0;
    let comingSoon = 0;
    for (const t of tools) {
      if (t.status === "live") live += 1;
      else if (t.status === "stopped") stopped += 1;
      else comingSoon += 1;
    }
    return { total: tools.length, live, stopped, comingSoon };
  }, [tools]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (catFilter !== "All" && t.category !== catFilter) return false;
      if (!q) return true;
      return `${t.title} ${t.category} ${t.description} ${t.url} ${(t.tags || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [tools, query, statusFilter, catFilter]);

  const handleSaveTool = async (payload) => {
    const sortTools = (list) =>
      [...list].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

    if (editingTool) {
      const { data } = await updateAdminToolApi(editingTool.id, payload);
      const updated = data?.data;
      setTools((prev) => sortTools(prev.map((t) => (t.id === updated.id ? updated : t))));
      showToast(`${updated.title} updated`);
    } else {
      const { data } = await createAdminToolApi(payload);
      const created = data?.data;
      setTools((prev) => sortTools([...prev, created]));
      showToast(`${created.title} added`);
    }
  };

  const handleToggleLiveStop = async (tool) => {
    const nextStatus = tool.status === "live" ? "stopped" : "live";
    setBusyId(tool.id);
    try {
      const { data } = await updateAdminToolStatusApi(tool.id, nextStatus);
      const updated = data?.data;
      setTools((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast(
        nextStatus === "live"
          ? `${updated.title} is now Live`
          : `${updated.title} stopped (Under Maintenance)`
      );
    } catch (err) {
      showToast(err?.response?.data?.message || "Could not change tool status");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (tool) => {
    if (!window.confirm(`Delete "${tool.title}" permanently?`)) return;
    setBusyId(tool.id);
    try {
      await deleteAdminToolApi(tool.id);
      setTools((prev) => prev.filter((t) => t.id !== tool.id));
      showToast(`${tool.title} deleted`);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to delete tool");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="ph">
        <div>
          <h2>Tools Manager</h2>
          <div className="sub">
            Manage live tools, categories, embedded links, and maintenance states.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="ghost" onClick={() => loadTools(true)} disabled={loading}>
            <AdminIcon>{ADMIN_PATHS.sync}</AdminIcon>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setEditingTool(null);
              setModalOpen(true);
            }}
          >
            <AdminIcon>{ADMIN_PATHS.plus}</AdminIcon>
            Add Tool
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="kpis">
        <div className="card kpi" style={{ "--c": "var(--acc)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.grid}</AdminIcon>
          </div>
          <div>
            <b>{counts.total}</b>
            <span>Total Tools</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--e)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.act}</AdminIcon>
          </div>
          <div>
            <b>{counts.live}</b>
            <span>Live</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--m)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.warn}</AdminIcon>
          </div>
          <div>
            <b>{counts.stopped}</b>
            <span>Under Maintenance</span>
          </div>
        </div>
        <div className="card kpi" style={{ "--c": "var(--b)" }}>
          <div className="sic">
            <AdminIcon>{ADMIN_PATHS.brief}</AdminIcon>
          </div>
          <div>
            <b>{counts.comingSoon}</b>
            <span>Coming Soon</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="bar" style={{ marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
          <label className="inp">
            <AdminIcon>{ADMIN_PATHS.search}</AdminIcon>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, URLs, or tags"
            />
          </label>
          {[
            ["all", "All"],
            ["live", "Live"],
            ["stopped", "Stopped"],
            ["coming_soon", "Coming Soon"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`fl${statusFilter === key ? " on" : ""}`}
              onClick={() => setStatusFilter(key)}
            >
              {label}
            </button>
          ))}
          <span style={{ width: 1, height: 22, background: "var(--line)", margin: "0 2px" }} />
          {["All", ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`fl${catFilter === cat ? " on" : ""}`}
              onClick={() => setCatFilter(cat)}
            >
              {cat === "All" ? "All Categories" : cat}
            </button>
          ))}
        </div>

        {error && (
          <div style={{ color: "var(--h)", padding: "10px 0", fontSize: 13 }}>{error}</div>
        )}

        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Category</th>
                <th>Target Link & Mode</th>
                <th>Opens</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && tools.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 28, color: "var(--mu)" }}>
                    Loading tools…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 28, color: "var(--mu)" }}>
                    No tools match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const st = STATUS_META[t.status] || STATUS_META.coming_soon;
                  const isLive = t.status === "live";
                  const isBusy = busyId === t.id;
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                          <span>{t.title}</span>
                          {t.isFeatured && (
                            <span className="pill p-Pro" style={{ fontSize: 10 }}>
                              Featured
                            </span>
                          )}
                        </div>
                        {t.description && (
                          <div className="sub" style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {t.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="pill">{t.category}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          <span style={{ fontSize: 12, color: "var(--mu)" }}>
                            {LAUNCH_LABELS[t.launchMode] || "Embedded"}
                          </span>
                          {t.url ? (
                            <a
                              href={t.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: 12,
                                color: "var(--b)",
                                maxWidth: 240,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                display: "inline-block",
                              }}
                              title={t.url}
                            >
                              {t.url}
                            </a>
                          ) : (
                            <span className="sub">No URL set</span>
                          )}
                        </div>
                      </td>
                      <td>{Number(t.usageCount || 0).toLocaleString("en-IN")}</td>
                      <td>
                        <span className={`pill ${st.pill}`}>{st.label}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="ghost"
                            disabled={isBusy}
                            onClick={() => handleToggleLiveStop(t)}
                            style={{
                              color: isLive ? "var(--m)" : "var(--e)",
                              borderColor: isLive ? "rgba(251,191,36,0.35)" : "rgba(52,211,153,0.35)",
                            }}
                          >
                            {isLive ? "Stop" : "Go Live"}
                          </button>
                          {t.url && t.launchMode === "embed" && (
                            <button
                              type="button"
                              className="ghost"
                              onClick={() => setPreviewTool(t)}
                            >
                              Preview
                            </button>
                          )}
                          <button
                            type="button"
                            className="ghost"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingTool(t);
                              setModalOpen(true);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="ghost"
                            disabled={isBusy}
                            onClick={() => handleDelete(t)}
                            style={{ color: "var(--h)" }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminToolModal
        open={modalOpen}
        initialTool={editingTool}
        categories={categories}
        onClose={() => {
          setModalOpen(false);
          setEditingTool(null);
        }}
        onSave={handleSaveTool}
      />

      <Modal
        open={Boolean(previewTool)}
        onClose={() => setPreviewTool(null)}
        title={previewTool ? `Embed Preview — ${previewTool.title}` : ""}
        panelClassName="md md-wide"
      >
        {previewTool && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span className="sub" style={{ margin: 0 }}>{previewTool.url}</span>
              <a
                href={previewTool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost"
                style={{ textDecoration: "none", fontSize: 12 }}
              >
                Open in New Tab ↗
              </a>
            </div>
            <iframe
              src={previewTool.url}
              title={previewTool.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
              style={{
                width: "100%",
                height: "60vh",
                border: "1px solid var(--line)",
                borderRadius: 10,
                background: "#09090b",
              }}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
