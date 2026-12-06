import defaultAvatar from "../../../assets/default-avatar.webp";
import { Icon, LINK_ICONS, SectionTitle } from "../data/overviewData";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

export default function OverviewHeroSection({
  user,
  D,
  pctStrength,
  statCards,
  syncing = false,
  onSync,
  onEditProfile,
  onUploadCv,
  readOnly = false,
  viewCount = 0,
}) {
  return (
    <>
      <section className={`hero${readOnly ? " readonly" : ""}`}>
        <div className="card id">
          <div className="hero-top-controls">
            {readOnly ? (
              <span className="privacy-corner-btn">
                {viewCount} profile view{viewCount === 1 ? "" : "s"}
              </span>
            ) : (
              <>
                <span
                  className={`privacy-corner-btn${D.isPublic ? " public" : ""}`}
                  title="Change visibility in Edit Profile → Account Settings"
                >
                  <span>{D.isPublic ? "Public" : "Private"}</span>
                </span>
                {D.isPublic && D.username && (
                  <a
                    href={`/u/${D.username}`}
                    target="_blank"
                    rel="noreferrer"
                    className="refresh-corner-btn"
                    title="Open public profile"
                  >
                    <span>Share ↗</span>
                  </a>
                )}
                <button
                  type="button"
                  className={`refresh-corner-btn${syncing ? " spinning" : ""}`}
                  disabled={syncing}
                  onClick={onSync}
                  title="Refresh platform data"
                  aria-label="Refresh platform data"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 4 23 10 17 10" />
                    <polyline points="1 20 1 14 7 14" />
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                  </svg>
                  <span>{syncing ? "Syncing..." : "Refresh"}</span>
                </button>
              </>
            )}
          </div>

          <img
            src={resolveMediaUrl(D.avatar || user?.avatar) || defaultAvatar}
            alt={D.name}
            className="av-img"
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2>{D.name}</h2>
            {readOnly && D.username && (
              <div className="sub" style={{ margin: "2px 0 0" }}>
                @{D.username}
              </div>
            )}
            {D.subtitle && (
              <div className="sub" style={{ margin: "2px 0 0" }}>
                {D.subtitle}
              </div>
            )}
            {readOnly && D.contact && (
              <div className="sub" style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.72)" }}>
                {D.contact}
              </div>
            )}
            <div className="chips">
              {D.links.map(([label, verified, url]) =>
                url ? (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className={`chip clickable${verified ? " v" : ""}`}
                    title={`Open ${label}`}
                  >
                    {LINK_ICONS[label] && (
                      <Icon style={{ width: 13, height: 13 }}>
                        {LINK_ICONS[label]}
                      </Icon>
                    )}
                    {label}
                  </a>
                ) : (
                  <span key={label} className={`chip${verified ? " v" : ""}`}>
                    {LINK_ICONS[label] && (
                      <Icon style={{ width: 13, height: 13 }}>
                        {LINK_ICONS[label]}
                      </Icon>
                    )}
                    {label}
                  </span>
                )
              )}
              {D.looking && <span className="chip">Looking for: {D.looking}</span>}
            </div>
          </div>
          {!readOnly && (
            <div className="hero-actions">
              <button type="button" className="cv-btn" onClick={onUploadCv}>
                Auto-fill via CV
              </button>
              <button type="button" className="ghost" onClick={onEditProfile}>
                Edit profile
              </button>
            </div>
          )}
        </div>

        {!readOnly && (
          <div className="card">
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div className="ring" style={{ "--p": pctStrength }}>
                <b>{pctStrength}%</b>
              </div>
              <div>
                <SectionTitle title="Profile strength" />
                <div className="sub" style={{ margin: 0 }}>
                  Recruiters see this first.
                </div>
              </div>
            </div>
            <ul className="todo">
              {D.todo.map(([label, done]) => (
                <li key={label} className={done ? "d" : ""}>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="stats">
        {statCards.map((s) => (
          <div key={s.label} className="card stat" style={{ "--c": s.color }}>
            <div className="sic" style={{ "--c": s.color }}>
              <Icon>{s.icon}</Icon>
            </div>
            <div>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
