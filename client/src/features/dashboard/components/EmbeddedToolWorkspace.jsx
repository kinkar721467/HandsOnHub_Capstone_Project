import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getToolBySlugApi, trackToolOpenApi } from "../api/dashboard.api";
import { Icon, PATHS } from "../data/toolsIcons";
import CodingCompiler from "./CodingCompiler";
import ECSimulator from "./ECSimulator";
import "../pages/ToolsPage.css";

export default function EmbeddedToolWorkspace() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const trackedRef = useRef("");

  const [tool, setTool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [frameLoading, setFrameLoading] = useState(true);
  const [frameKey, setFrameKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const loadTool = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getToolBySlugApi(slug);
      const found = data?.data || null;
      setTool(found);
      if (found?.status === "live" && trackedRef.current !== found.slug) {
        trackedRef.current = found.slug;
        trackToolOpenApi(found.slug).catch(() => {});
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load tool.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setFrameLoading(true);
    loadTool();
  }, [loadTool]);

  useEffect(() => {
    if (!fullscreen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const goBack = () => navigate("/dashboard/tools");

  if (loading) {
    return (
      <div className="hoh-tools">
        <div className="wrap">
          <div className="card" style={{ padding: 28, textAlign: "center" }}>
            <div className="sub">Loading tool workspace…</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !tool) {
    return (
      <div className="hoh-tools">
        <div className="wrap">
          <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
            <h3 style={{ margin: 0 }}>{error || "Tool not found"}</h3>
            <button type="button" className="go" onClick={goBack}>
              ← Back to Tools
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tool.status === "stopped") {
    return (
      <div className="hoh-tools">
        <div className="wrap">
          <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
            <span className="pill soon" style={{ color: "var(--m)", borderColor: "rgba(251,191,36,0.35)" }}>
              Under Maintenance
            </span>
            <h2 style={{ margin: 0 }}>{tool.title} is temporarily paused</h2>
            <p className="sub" style={{ margin: 0 }}>
              An administrator has paused this tool for maintenance. Please check back soon.
            </p>
            <button type="button" className="go" onClick={goBack}>
              ← Back to Tools
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tool.status === "live" && tool.launchMode === "internal") {
    const InternalComp =
      tool.slug === "ec-simulator" || tool.icon === "circuit" ? ECSimulator : CodingCompiler;
    return (
      <div className="hoh-tools">
        <InternalComp onBack={goBack} />
      </div>
    );
  }

  if (tool.status !== "live" || !tool.url) {
    return (
      <div className="hoh-tools">
        <div className="wrap">
          <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
            <span className="pill soon">Coming Soon</span>
            <h2 style={{ margin: 0 }}>{tool.title}</h2>
            <p className="sub" style={{ margin: 0 }}>
              {tool.description || "This tool is currently in development."}
            </p>
            <button type="button" className="go" onClick={goBack}>
              ← Back to Tools
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="hoh-tools"
      style={
        fullscreen
          ? {
              position: "fixed",
              inset: 0,
              zIndex: 80,
              background: "var(--bg, #09090b)",
              padding: 12,
              display: "flex",
              flexDirection: "column",
            }
          : { display: "flex", flexDirection: "column", gap: 10, height: "calc(100vh - 84px)" }
      }
    >
      {/* Compact Workspace Toolbar */}
      <div
        className="card"
        style={{
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          flex: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="fl"
            onClick={goBack}
            style={{ padding: "6px 12px" }}
          >
            ← Back to Tools
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>{tool.title}</span>
            <span className="tag">{tool.category}</span>
            <span className="pill live">Live</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="fl"
            onClick={() => {
              setFrameLoading(true);
              setFrameKey((k) => k + 1);
            }}
            style={{ padding: "6px 10px" }}
          >
            Reload
          </button>
          <button
            type="button"
            className="fl"
            onClick={() => setFullscreen((f) => !f)}
            style={{ padding: "6px 10px" }}
          >
            {fullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="fl"
            style={{ padding: "6px 10px", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
          >
            Open in New Tab
            <Icon style={{ width: 14, height: 14 }}>{PATHS.arr}</Icon>
          </a>
        </div>
      </div>

      {/* Embedded Tool Viewport */}
      <div
        className="card"
        style={{
          flex: 1,
          minHeight: 420,
          padding: 0,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {frameLoading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "var(--card, #111114)",
              zIndex: 2,
            }}
          >
            <div style={{ fontWeight: 600 }}>Loading {tool.title}…</div>
            <div className="sub" style={{ margin: 0 }}>
              If the tool does not appear, use "Open in New Tab" above.
            </div>
          </div>
        )}

        <iframe
          key={`${tool.slug}-${frameKey}`}
          src={tool.url}
          title={tool.title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setFrameLoading(false)}
          style={{
            width: "100%",
            height: "100%",
            border: 0,
            display: "block",
            background: "#09090b",
          }}
        />
      </div>
    </div>
  );
}
