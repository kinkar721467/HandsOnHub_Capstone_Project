import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon, PATHS } from "../data/toolsIcons";
import { getToolsApi, trackToolOpenApi } from "../api/dashboard.api";
import "./ToolsPage.css";

const STATUS_BADGE = {
  live: { label: "Live", cls: "live" },
  stopped: { label: "Under Maintenance", cls: "soon" },
  coming_soon: { label: "Coming Soon", cls: "soon" },
};

export default function ToolsPage() {
  const navigate = useNavigate();
  const [toolsList, setToolsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("All");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");

  const loadTools = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getToolsApi();
      setToolsList(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load developer tools.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  const liveCount = useMemo(
    () => toolsList.filter((t) => t.status === "live").length,
    [toolsList]
  );
  const maintCount = useMemo(
    () => toolsList.filter((t) => t.status === "stopped").length,
    [toolsList]
  );
  const soonCount = useMemo(
    () => toolsList.filter((t) => t.status === "coming_soon").length,
    [toolsList]
  );
  const categories = useMemo(
    () => ["All", ...new Set(toolsList.map((t) => t.category).filter(Boolean))],
    [toolsList]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return toolsList.filter((t) => {
      if (tab === "Live" && t.status !== "live") return false;
      if (tab === "Maintenance" && t.status !== "stopped") return false;
      if (tab === "Coming Soon" && t.status !== "coming_soon") return false;
      if (cat !== "All" && t.category !== cat) return false;
      if (!q) return true;
      return `${t.title} ${t.description} ${t.category} ${(t.tags || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [toolsList, tab, cat, query]);

  const handleLaunch = (tool) => {
    if (tool.status !== "live") return;
    if (tool.launchMode === "external" && tool.url) {
      trackToolOpenApi(tool.slug).catch(() => {});
      window.open(tool.url, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(`/dashboard/tools/${tool.slug}`);
  };

  const statItems = [
    [toolsList.length, "Developer tools", "compiler", "var(--acc)"],
    [liveCount, "Live & interactive", "zap", "var(--e)"],
    [categories.length - 1, "Categories", "dsa", "var(--b)"],
    [soonCount + maintCount, "Maintenance / Soon", "clock", "var(--m)"],
  ];

  return (
    <div className="hoh-tools">
      <div className="wrap">
        <div>
          <h2>Developer Tools</h2>
          <div className="sub">
            Interactive tools to code, simulate, and visualize — all in one place.
          </div>
        </div>

        <section className="stats">
          {statItems.map(([val, label, ic, color]) => (
            <div key={label} className="card stat" style={{ "--c": color }}>
              <div className="sic">
                <Icon>{PATHS[ic] || PATHS.compiler}</Icon>
              </div>
              <div>
                <b>{val}</b>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </section>

        <div className="bar">
          <div className="tabs">
            {[
              ["All", toolsList.length],
              ["Live", liveCount],
              ...(maintCount > 0 ? [["Maintenance", maintCount]] : []),
              ["Coming Soon", soonCount],
            ].map(([name, count]) => (
              <button
                key={name}
                type="button"
                className={tab === name ? "on" : ""}
                onClick={() => setTab(name)}
              >
                {name}
                <em>{count}</em>
              </button>
            ))}
          </div>

          <label className="inp">
            <Icon>{PATHS.regex}</Icon>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools or features"
            />
          </label>

          <div className="bar">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`fl${cat === c ? " on" : ""}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span className="sub" style={{ margin: 0, color: "var(--h)" }}>{error}</span>
            <button type="button" className="fl" onClick={loadTools}>
              Retry
            </button>
          </div>
        )}

        <section className="grid">
          {loading ? (
            <div className="empty">Loading developer tools…</div>
          ) : !filtered.length ? (
            <div className="empty">
              No tools match your search. Try clearing a filter.
            </div>
          ) : (
            filtered.map((t) => {
              const isLive = t.status === "live";
              const isStopped = t.status === "stopped";
              const badge = STATUS_BADGE[t.status] || STATUS_BADGE.coming_soon;
              const iconPath = PATHS[t.icon] || PATHS.circuit;

              return (
                <article
                  key={t.id}
                  className={`card tc ${isLive ? "live" : "soon"}`}
                  style={{ "--c": t.accentColor || "var(--b)" }}
                  onClick={() => isLive && handleLaunch(t)}
                >
                  <div className="tc-top">
                    <div className="tic">
                      <Icon>{iconPath}</Icon>
                    </div>
                    <span
                      className={`pill ${badge.cls}`}
                      style={
                        isStopped
                          ? { color: "var(--m)", borderColor: "rgba(251,191,36,0.35)" }
                          : undefined
                      }
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <h3 style={{ margin: 0 }}>{t.title}</h3>
                      <span className="tag" style={{ fontSize: 11 }}>{t.category}</span>
                    </div>
                    {t.description && <p className="sub">{t.description}</p>}
                  </div>

                  {t.tags?.length > 0 && (
                    <div className="tags">
                      {t.tags.map((tg) => (
                        <span key={tg} className="tag">
                          {tg}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className="go"
                    disabled={!isLive}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isLive) handleLaunch(t);
                    }}
                  >
                    {isLive ? (
                      <>
                        Open tool <Icon>{PATHS.arr}</Icon>
                      </>
                    ) : isStopped ? (
                      "Under Maintenance"
                    ) : (
                      "Coming soon"
                    )}
                  </button>
                </article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
