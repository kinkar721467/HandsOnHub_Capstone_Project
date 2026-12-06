import { useRef } from "react";
import { computeScore, Icon, ICONS, MatchRing } from "../utils/jobScoring";
import { useJobProfiles } from "../hooks/useJobProfiles";
import JobDetailPanel from "../components/JobDetailPanel";
import "./JobProfilesPage.css";

export default function JobProfilesPage() {
  const {
    tab, setTab,
    setSelectedId,
    subTab, setSubTab,
    query, setQuery,
    sort, setSort,
    onlyStrong, setOnlyStrong,
    onlyRemoteHybrid, setOnlyRemoteHybrid,
    savedIds,
    mySkills,
    stats,
    filteredJobs,
    activeJob,
    handleApply,
    handleToggleSave,
    handleLearnSkill,
    handleCheckMatch,
    checkingMatch,
  } = useJobProfiles();

  const detRef = useRef(null);

  return (
    <div className="hoh-jobs">
      <div className="wrap">
        <div className="head">
          <div>
            <h2>Find roles that fit you</h2>
            <div className="sub">
              Matches are scored against the skills in your profile and resume.
              Pick a job to see your gaps and a plan to close them.
            </div>
          </div>
        </div>

        <section className="stats">
          {stats.map((s) => (
            <div key={s.label} className="card stat" style={{ "--c": s.color }}>
              <div className="sic">
                <Icon>{s.icon}</Icon>
              </div>
              <div>
                <b>{s.val}</b>
                <span>{s.label}</span>
              </div>
            </div>
          ))}
        </section>

        <div className="bar">
          <div className="tabs">
            {["Discover", "Applications", "Saved"].map((t) => (
              <button
                key={t}
                type="button"
                className={tab === t ? "on" : ""}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="inp">
            <Icon>{ICONS.search}</Icon>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company or skill"
            />
          </label>

          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="m">Best match</option>
            <option value="s">Highest salary</option>
            <option value="n">Newest</option>
          </select>

          <span
            className={`fl${onlyStrong ? " on" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setOnlyStrong((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOnlyStrong((v) => !v);
              }
            }}
          >
            80%+ match
          </span>

          <span
            className={`fl${onlyRemoteHybrid ? " on" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => setOnlyRemoteHybrid((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOnlyRemoteHybrid((v) => !v);
              }
            }}
          >
            Remote or hybrid
          </span>
        </div>

        <section className="grid">
          <div className="list">
            {!filteredJobs.length ? (
              <div className="empty">
                No jobs here yet. Try clearing a filter or saving a job from Discover.
              </div>
            ) : (
              filteredJobs.map((j) => {
                const score = computeScore(j, mySkills);
                const isSelected = activeJob?.id === j.id;
                return (
                  <button
                    key={j.id}
                    type="button"
                    className={`job${isSelected ? " on" : ""}`}
                    onClick={() => {
                      setSelectedId(j.id);
                      setSubTab("Overview");
                      if (window.innerWidth < 1020) {
                        detRef.current?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <div className="lg" style={{ background: j.c }}>{j.l}</div>
                    <div className="t">
                      <b>{j.role}</b>
                      <small>{j.co} · {j.loc} · {j.mode}</small>
                      <div className="sal">
                        ₹{j.lpa} LPA
                        {j.st && <span className={`pill p-${j.st}`}>{j.st}</span>}
                      </div>
                    </div>
                    <MatchRing score={score} />
                  </button>
                );
              })
            )}
          </div>

          <div className="card det" ref={detRef}>
            <JobDetailPanel
              job={activeJob}
              mySkills={mySkills}
              isSaved={activeJob ? savedIds.has(activeJob.id) : false}
              subTab={subTab}
              setSubTab={setSubTab}
              onApply={handleApply}
              onToggleSave={handleToggleSave}
              onLearnSkill={handleLearnSkill}
              onCheckMatch={handleCheckMatch}
              checkingMatch={checkingMatch}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
