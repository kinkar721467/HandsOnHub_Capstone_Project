import { useMemo, useState } from "react";
import { PLATFORM_META, SectionTitle } from "../data/overviewData";
import { PLATFORMS } from "../../profile/data/platformData";

export default function OverviewPlatformsSection({
  sortedPlatforms,
  maxPlatformSolved,
  totalFor,
  E,
  M,
  H,
  ALL,
  easyPct,
  medPct,
  topics,
  maxTopic,
  onManage,
  readOnly = false,
}) {
  const [showAllTopics, setShowAllTopics] = useState(false);
  const visibleTopics = showAllTopics ? topics : topics.slice(0, 5);
  const iconByLabel = useMemo(() => {
    const map = {};
    for (const list of Object.values(PLATFORMS)) {
      for (const item of list) {
        map[item.label] = item;
      }
    }
    return map;
  }, []);

  return (
    <section className="g2">
      <div className="card">
        <div className="hd">
          <div>
            <SectionTitle title="Solved by platform" />
            <div className="sub">
              Synced from the usernames you verified in Profile → Platform.
            </div>
          </div>
          {!readOnly && (
            <button type="button" className="ghost" onClick={onManage}>
              Manage
            </button>
          )}
        </div>

        <div className="legend">
          <span>
            <i style={{ background: "var(--e)" }} />
            Easy
          </span>
          <span>
            <i style={{ background: "var(--m)" }} />
            Medium
          </span>
          <span>
            <i style={{ background: "var(--h)" }} />
            Hard
          </span>
        </div>

        <div>
          {sortedPlatforms.map((p) => {
            const t = totalFor(p);
            const w = (t / maxPlatformSolved) * 100;
            const [abbr, color] = PLATFORM_META[p.n] ?? ["?", "#64748b"];
            const platMeta = iconByLabel[p.n];
            return (
              <div key={p.n} className={`plat${p.ok ? "" : " off"}`}>
                <div className="nm">
                  <div
                    className="pi"
                    style={{
                      background: platMeta ? "rgba(255,255,255,0.06)" : color,
                      border: platMeta ? "1px solid rgba(255,255,255,0.1)" : undefined,
                      filter: p.ok ? undefined : "grayscale(1)",
                    }}
                  >
                    {platMeta?.icon || abbr}
                  </div>
                  <div>
                    <em>{p.n}</em>
                    <small>{p.s}</small>
                  </div>
                </div>

                {p.ok ? (
                  <div className="bar" style={{ width: `${Math.max(w, 4)}%` }}>
                    <i style={{ flex: p.e, background: "var(--e)" }} />
                    <i style={{ flex: p.m, background: "var(--m)" }} />
                    <i style={{ flex: p.h, background: "var(--h)" }} />
                  </div>
                ) : (
                  <div className="sub" style={{ margin: 0 }}>
                    Add your username to sync
                  </div>
                )}

                <div className="n">{p.ok ? t : "–"}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gap: 16 }}>
        <div className="card">
          <SectionTitle title="Difficulty split" />
          <div className="sub">All platforms combined</div>
          <div className="diff">
            <div
              className="donut"
              style={{
                background: ALL
                  ? `conic-gradient(var(--e) 0 ${easyPct}%,var(--m) ${easyPct}% ${medPct}%,var(--h) ${medPct}% 100%)`
                  : "rgba(255,255,255,0.08)",
              }}
            >
              <b>
                {ALL}
                <small>solved</small>
              </b>
            </div>
            <div className="rows">
              {[
                ["Easy", E, "var(--e)"],
                ["Medium", M, "var(--m)"],
                ["Hard", H, "var(--h)"],
              ].map(([label, count, color]) => (
                <div key={label}>
                  <span style={{ color }}>{label}</span>
                  <b>{count}</b>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="hd" style={{ marginBottom: 4 }}>
            <div>
              <SectionTitle title="Strongest topics" />
              <div className="sub" style={{ marginBottom: 0 }}>By problems solved</div>
            </div>
            {topics.length > 5 && (
              <button
                type="button"
                className="ghost"
                onClick={() => setShowAllTopics((v) => !v)}
              >
                {showAllTopics ? "Show less" : `Show all (${topics.length})`}
              </button>
            )}
          </div>
          <div style={{ marginTop: 12 }}>
            {topics.length === 0 ? (
              <div className="sub" style={{ margin: 0 }}>
                No topics synced yet. Connect a coding platform in Profile → Platform.
              </div>
            ) : (
              visibleTopics.map(([topic, count]) => (
                <div key={topic} className="topic">
                  <span>{topic}</span>
                  <div className="bar">
                    <i style={{ width: `${(count / maxTopic) * 100}%` }} />
                  </div>
                  <span>{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
