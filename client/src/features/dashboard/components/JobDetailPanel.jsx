import { SKILL_PLANS } from "../data/jobsData";
import { buildPlan, computeScore, exportJobPdf, Icon, ICONS, MatchRing } from "../utils/jobScoring";

export default function JobDetailPanel({
  job,
  mySkills,
  isSaved,
  subTab,
  setSubTab,
  onApply,
  onToggleSave,
  onLearnSkill,
  onCheckMatch,
  checkingMatch,
}) {
  if (!job) {
    return <div className="empty">Select a job to see the details.</div>;
  }

  const s = computeScore(job, mySkills);
  const have = job.req.filter((x) => mySkills.has(x));
  const miss = job.req.filter((x) => !mySkills.has(x));
  const nh = job.nice.filter((x) => mySkills.has(x));
  const nm = job.nice.filter((x) => !mySkills.has(x));
  const plan = buildPlan(job, mySkills);

  return (
    <>
      <div className="dh">
        <div className="lg" style={{ background: job.c }}>{job.l}</div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <h3>{job.role}</h3>
          <div className="sub">
            {job.co} · {job.loc} · Posted {job.age < 2 ? "yesterday" : `${job.age} days ago`}
          </div>
        </div>
        <MatchRing score={s} big />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn" disabled={Boolean(job.st)} onClick={() => onApply(job.id)}>
          {job.st || "Apply now"}
        </button>
        <button type="button" className={`ghost${isSaved ? " on" : ""}`} onClick={() => onToggleSave(job.id)}>
          {isSaved ? "Saved" : "Save job"}
        </button>
        <button
          type="button"
          className="ghost"
          style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
          onClick={() => exportJobPdf(job, mySkills)}
        >
          <Icon>{ICONS.download}</Icon>
          Company PDF
        </button>
        {onCheckMatch && (
          <button
            type="button"
            className="ghost"
            disabled={checkingMatch}
            onClick={() => onCheckMatch(job.id)}
          >
            {checkingMatch ? "Checking…" : "Check match"}
          </button>
        )}
      </div>

      <div className="tabs" style={{ alignSelf: "start", justifySelf: "start" }}>
        {["Overview", "Skill gap", "Progression plan"].map((t) => (
          <button key={t} type="button" className={subTab === t ? "on" : ""} onClick={() => setSubTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {subTab === "Overview" && (
        <>
          <div className="kv">
            <div><span>Salary</span><b>₹{job.lpa} LPA</b></div>
            <div><span>Experience</span><b>{job.exp}</b></div>
            <div><span>Type</span><b>{job.type}</b></div>
            <div><span>Work mode</span><b>{job.mode}</b></div>
          </div>

          <div>
            <h4><Icon>{ICONS.list}</Icon>About the role</h4>
            <p className="sub" style={{ fontSize: 14 }}>{job.desc}</p>
          </div>

          <div>
            <h4><Icon>{ICONS.chk}</Icon>What you will do</h4>
            <ul className="pts">
              {job.resp.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>

          <div>
            <h4><Icon>{ICONS.star}</Icon>Skills needed</h4>
            <div className="tags">
              {job.req.map((x) => (
                <span key={x} className={`tag ${mySkills.has(x) ? "ok" : "no"}`}>{x}</span>
              ))}
              {job.nice.map((x) => (
                <span key={x} className="tag" style={{ opacity: 0.8 }}>{x} · bonus</span>
              ))}
            </div>
          </div>
        </>
      )}

      {subTab === "Skill gap" && (
        <>
          <div>
            <div className="mrow">
              <span>Required skills</span>
              <div className="meter"><i style={{ width: `${Math.round((have.length / job.req.length) * 100)}%` }} /></div>
              <b>{have.length}/{job.req.length}</b>
            </div>
            <div className="mrow">
              <span>Bonus skills</span>
              <div className="meter">
                <i style={{ width: `${job.nice.length ? Math.round((nh.length / job.nice.length) * 100) : 0}%`, background: "var(--acc)" }} />
              </div>
              <b>{nh.length}/{job.nice.length}</b>
            </div>
          </div>

          <div>
            <h4><Icon>{ICONS.chk}</Icon>You already have</h4>
            <div className="tags">
              {have.concat(nh).length ? (
                have.concat(nh).map((x) => <span key={x} className="tag ok">✓ {x}</span>)
              ) : (
                <span className="sub">Nothing yet</span>
              )}
            </div>
          </div>

          <div>
            <h4><Icon>{ICONS.road}</Icon>Gaps to close</h4>
            {miss.concat(nm).length ? (
              miss.concat(nm).map((x) => (
                <div key={x} className="gap">
                  <div>
                    <b>{x}</b>
                    <small>{job.req.includes(x) ? "Required" : "Bonus"} · about {(SKILL_PLANS[x] || [3])[0]} weeks</small>
                  </div>
                  <button type="button" className="ghost" onClick={() => onLearnSkill(x)}>
                    I have learned this
                  </button>
                </div>
              ))
            ) : (
              <div className="note">You cover every skill for this role. Focus on interview practice.</div>
            )}
          </div>

          <div className="note">
            Tip: add a project that uses {miss[0] || nm[0] || job.req[0]} to your Resume tab. Recruiters look for proof, not only a keyword.
          </div>
        </>
      )}

      {subTab === "Progression plan" && (
        <>
          <div className="note">
            Finish {plan.steps.length} steps in about <b style={{ color: "var(--tx)" }}>{plan.w} weeks</b> and your match goes from {s}% to <b className="up">{plan.final}%</b>.
          </div>

          {plan.steps.length ? (
            <div className="tl">
              {plan.steps.map((x) => (
                <div key={x.s} className="step">
                  <div className="r">
                    <b>{x.s}</b>
                    <span className="up">→ {x.m}% match</span>
                  </div>
                  <small>{x.req ? "Required" : "Bonus"} · {x.w} weeks · done by week {x.t}</small>
                  <div className="sub" style={{ marginTop: 4 }}>{x.a}</div>
                </div>
              ))}
              <div className="step fin">
                <b>Update your resume and apply</b>
                <div className="sub">Add the new projects to Resume, then apply with confidence.</div>
              </div>
            </div>
          ) : (
            <div className="tl">
              <div className="step fin">
                <b>Interview prep</b>
                <div className="sub">You meet every requirement. Practice mock interviews for {job.co}.</div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
