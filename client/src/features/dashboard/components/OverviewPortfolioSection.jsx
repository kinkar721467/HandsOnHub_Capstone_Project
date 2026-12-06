import { useState } from "react";
import { Icon, SectionTitle } from "../data/overviewData";

function ProjectCard({ title, desc, stack, link, period, index }) {
  const [expanded, setExpanded] = useState(false);

  const techList = String(stack || "")
    .split(/[,·|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  const hasLink = /^https?:\/\//i.test(link || "");
  const isGithub = /github\.com/i.test(link || "");
  const isLongDesc = String(desc || "").length > 115;

  return (
    <article className="proj">
      <div className="proj-top">
        <div className="proj-badge" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div className="proj-title-wrap">
          <div className="proj-hd">
            <h3>{title}</h3>
            {hasLink && (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className="proj-icon-btn"
                title={isGithub ? "View on GitHub" : "Open project link"}
                aria-label={isGithub ? `Open ${title} on GitHub` : `Open ${title}`}
              >
                {isGithub ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.7 5.39-5.26 5.67.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                )}
                <span>{isGithub ? "GitHub" : "Live"}</span>
              </a>
            )}
          </div>
          <div className="proj-meta">
            <span>#{String(index + 1).padStart(2, "0")}</span>
            {period && <span>· {period}</span>}
          </div>
        </div>
      </div>

      {desc && (
        <div className="proj-desc-wrap">
          <p className={expanded ? "expanded" : ""}>{desc}</p>
          {isLongDesc && (
            <button
              type="button"
              className="proj-more"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}

      {techList.length > 0 && (
        <div className="proj-tags">
          {techList.map((t, idx) => (
            <span key={`${t}-${idx}`} className="proj-tag">
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

export default function OverviewPortfolioSection({
  D,
  skillKeys,
  activeSkillTab,
  setActiveSkillTab,
  onAddProject,
  readOnly = false,
}) {
  return (
    <>
      <section className="g2 g2-eq">
        <div className="card">
          <SectionTitle title="Skills" />
          <div className="sub">From Education → Skills &amp; about</div>
          <div className="tabs" role="tablist">
            {skillKeys.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={activeSkillTab === k}
                className={activeSkillTab === k ? "on" : ""}
                onClick={() => setActiveSkillTab(k)}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="tags">
            {(D.skills[activeSkillTab] ?? []).length === 0 ? (
              <div className="sub" style={{ margin: 0 }}>
                No {activeSkillTab.toLowerCase()} added yet.
              </div>
            ) : (
              (D.skills[activeSkillTab] ?? []).map((skill) => (
                <span key={skill} className="tag">
                  {skill}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <SectionTitle title="Education" />
          <div className="sub">Your academic path</div>
          <div className="tl">
            {D.edu.length === 0 ? (
              <div className="sub" style={{ margin: 0 }}>
                No education added yet.
              </div>
            ) : (
              D.edu.map(([degree, school, meta], i) => (
                <div key={`${degree}-${i}`}>
                  <b>{degree}</b>
                  <span>
                    {school}
                    {meta ? (
                      <>
                        <br />
                        {meta}
                      </>
                    ) : null}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="hd">
          <div>
            <SectionTitle title="Projects" />
            <div className="sub">Shown on your public portfolio</div>
          </div>
          {!readOnly && (
            <button type="button" className="ghost" onClick={onAddProject}>
              Add project
            </button>
          )}
        </div>
        {D.projects.length === 0 ? (
          <div className="sub" style={{ margin: 0 }}>
            No projects added yet. Add your projects in Edit Profile → Resume.
          </div>
        ) : (
          <div className="g3">
            {D.projects.map(([title, desc, stack, link, period], i) => (
              <ProjectCard
                key={`${title}-${i}`}
                title={title}
                desc={desc}
                stack={stack}
                link={link}
                period={period}
                index={i}
              />
            ))}
          </div>
        )}
      </section>

      <section className="g2 g2-eq">
        <div className="card">
          <SectionTitle title="Achievements" />
          <div className="sub">Wins worth showing</div>
          <div>
            {D.ach.length === 0 ? (
              <div className="sub" style={{ margin: 0 }}>
                No achievements added yet.
              </div>
            ) : (
              D.ach.map(([title, date], i) => (
                <div key={`${title}-${i}`} className="ach">
                  <div className="badge">
                    <Icon>
                      <circle cx="12" cy="9" r="6" />
                      <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
                    </Icon>
                  </div>
                  <div>
                    <b>{title}</b>
                    {date && <span>{date}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <SectionTitle title="Certifications" />
          <div className="sub">Verified learning</div>
          <div>
            {D.certs.length === 0 ? (
              <div className="sub" style={{ margin: 0 }}>
                No certifications added yet.
              </div>
            ) : (
              D.certs.map(([title, issuer, date], i) => (
                <div key={`${title}-${i}`} className="ach">
                  <div
                    className="badge"
                    style={{
                      color: "var(--acc)",
                      background: "color-mix(in srgb, var(--acc) 16%, var(--card))",
                    }}
                  >
                    <Icon>
                      <path d="M5 3h14v18l-7-4-7 4z" />
                    </Icon>
                  </div>
                  <div>
                    <b>{title}</b>
                    <span>{[issuer, date].filter(Boolean).join(" · ")}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}
