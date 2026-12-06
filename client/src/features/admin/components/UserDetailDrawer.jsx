import { useEffect, useState } from "react";
import { ADMIN_PATHS, AdminIcon } from "./AdminIcons";
import { avatarColor, initials } from "../data/adminData";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";
import { getAdminUserDetailApi } from "../api/admin.api";

export default function UserDetailDrawer({
  user,
  currentUserId,
  onClose,
  onToggleStatus,
  onBlacklist,
  onOpenProfile,
}) {
  const [tab, setTab] = useState("progress");
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [user, onClose]);

  useEffect(() => {
    if (!user?.id) {
      setDetail(null);
      return undefined;
    }
    let cancelled = false;
    setTab("progress");
    setLoadingDetail(true);
    getAdminUserDetailApi(user.id)
      .then(({ data }) => {
        if (!cancelled) setDetail(data?.data || null);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const isSelf = Boolean(user && currentUserId && user.id === currentUserId);
  const student = detail?.student || user;
  const profileDoc = detail?.documents?.profile || null;
  const locationText = [student?.city, student?.state, student?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      {user && <div className="dr-ov" onClick={onClose} />}
      <div className={`dr dr-wide${user ? " on" : ""}`} aria-label="User details">
        {user && student && (
          <>
            <div className="bar" style={{ justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 17, margin: 0 }}>User Inspector</h3>
              <div style={{ display: "flex", gap: 8 }}>
                {student.username && (
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "7px 12px", fontSize: 12.5 }}
                    onClick={() => onOpenProfile?.(student.username)}
                  >
                    Visit Full Profile →
                  </button>
                )}
                <button type="button" className="ghost" aria-label="Close" onClick={onClose}>
                  <AdminIcon>{ADMIN_PATHS.x}</AdminIcon>
                </button>
              </div>
            </div>

            {/* Identity Header */}
            <div className="who">
              {resolveMediaUrl(student.avatar) ? (
                <img
                  src={resolveMediaUrl(student.avatar)}
                  alt={student.name}
                  className="av"
                  style={{ width: 54, height: 54, objectFit: "cover" }}
                />
              ) : (
                <div
                  className="av"
                  style={{
                    width: 54,
                    height: 54,
                    fontSize: 18,
                    background: avatarColor(student.name),
                  }}
                >
                  {initials(student.name)}
                </div>
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <b style={{ fontSize: 17 }}>{student.name}</b>
                  <span className={`pill p-${student.status}`}>{student.status}</span>
                </div>
                <small style={{ wordBreak: "break-all" }}>
                  @{student.username} · {student.email}
                </small>
                <div className="sub" style={{ marginTop: 2 }}>
                  {student.college}
                  {locationText ? ` · ${locationText}` : ""}
                </div>
              </div>
            </div>

            {student.moderationReason && (
              <div
                style={{
                  padding: "8px 12px",
                  borderRadius: 10,
                  background: "color-mix(in srgb, var(--h) 12%, var(--card))",
                  border: "1px solid color-mix(in srgb, var(--h) 35%, var(--line))",
                  fontSize: 12.5,
                  color: "var(--h)",
                }}
              >
                <b>Moderation note:</b> {student.moderationReason}
              </div>
            )}

            {/* Tabs */}
            <div className="bar">
              {[
                ["progress", "Progress & Pace"],
                ["academics", "Academics & Platforms"],
                ["mongodb", "MongoDB Record"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`fl${tab === key ? " on" : ""}`}
                  onClick={() => setTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "progress" && (
              <div className="kv">
                <div>
                  <span>Global Rank</span>
                  <b>{student.globalRank ? `#${student.globalRank}` : "Unranked"}</b>
                </div>
                <div>
                  <span>College Rank</span>
                  <b>{student.collegeRank ? `#${student.collegeRank}` : "Unranked"}</b>
                </div>
                <div>
                  <span>Global Score</span>
                  <b style={{ color: "var(--acc)" }}>
                    {Number(student.globalScore || 0).toLocaleString("en-IN")} pts
                  </b>
                </div>
                <div>
                  <span>Weekly Score</span>
                  <b>{Number(student.weeklyScore || 0).toLocaleString("en-IN")} pts</b>
                </div>
                <div>
                  <span>Total Solved</span>
                  <b>{Number(student.totalSolved || 0).toLocaleString("en-IN")}</b>
                </div>
                <div>
                  <span>Difficulty Split</span>
                  <b>
                    E {student.easySolved || 0} · M {student.mediumSolved || 0} · H{" "}
                    {student.hardSolved || 0}
                  </b>
                </div>
                <div>
                  <span>7-Day Pace</span>
                  <b>{student.weeklySubmissions || 0} submissions</b>
                </div>
                <div>
                  <span>Consistency Streak</span>
                  <b>{student.streak || 0} days</b>
                </div>
                <div>
                  <span>Profile Strength</span>
                  <b>{student.profileStrength || 0}%</b>
                </div>
                <div>
                  <span>Verified Platforms</span>
                  <b>
                    {student.verifiedPlatforms || 0} / {student.connectedPlatforms || 0}
                  </b>
                </div>
                <div>
                  <span>Resume Uploaded</span>
                  <b>{student.hasResume ? "Yes" : "No"}</b>
                </div>
                <div>
                  <span>Projects / Skills</span>
                  <b>
                    {student.projectsCount || 0} projects · {student.skillsCount || 0} skills
                  </b>
                </div>
              </div>
            )}

            {tab === "academics" && (
              <div style={{ display: "grid", gap: 12 }}>
                {loadingDetail ? (
                  <div className="sub">Loading MongoDB profile sections…</div>
                ) : !profileDoc ? (
                  <div className="sub">No profile document created yet for this user.</div>
                ) : (
                  <>
                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>Education</div>
                      {Array.isArray(profileDoc.education) && profileDoc.education.length > 0 ? (
                        <div style={{ display: "grid", gap: 6 }}>
                          {profileDoc.education.map((edu, i) => (
                            <div
                              key={i}
                              style={{
                                padding: "8px 10px",
                                borderRadius: 10,
                                background: "var(--card2)",
                                border: "1px solid var(--line)",
                                fontSize: 12.5,
                              }}
                            >
                              <b>{edu.inst || "Institution"}</b>
                              <div className="sub">
                                {[edu.degree || edu.level, edu.branch, edu.end]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="sub">No education entries</div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>Connected Platforms</div>
                      {Array.isArray(profileDoc.platformData?.accounts) &&
                      profileDoc.platformData.accounts.length > 0 ? (
                        <div style={{ display: "grid", gap: 6 }}>
                          {profileDoc.platformData.accounts.map((acc, i) => (
                            <div
                              key={i}
                              style={{
                                padding: "8px 10px",
                                borderRadius: 10,
                                background: "var(--card2)",
                                border: "1px solid var(--line)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: 12.5,
                              }}
                            >
                              <div>
                                <b style={{ textTransform: "capitalize" }}>{acc.platform}</b>{" "}
                                <span className="sub">@{acc.handle}</span>
                              </div>
                              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <span>{acc.totalSolved || 0} solved</span>
                                <span className={`pill ${acc.verified ? "p-Active" : "p-Pending"}`}>
                                  {acc.verified ? "Verified" : "Unverified"}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="sub">No platforms connected yet</div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>Skills</div>
                      <div className="sub">
                        {[
                          profileDoc.skills?.languages,
                          profileDoc.skills?.frameworks,
                          profileDoc.skills?.tools,
                          profileDoc.skills?.soft,
                        ]
                          .filter(Boolean)
                          .join(", ") || "No skills added"}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {tab === "mongodb" && (
              <div>
                {loadingDetail ? (
                  <div className="sub">Loading MongoDB document…</div>
                ) : (
                  <pre
                    style={{
                      margin: 0,
                      padding: 12,
                      borderRadius: 12,
                      background: "var(--card2)",
                      border: "1px solid var(--line)",
                      fontSize: 11.5,
                      lineHeight: 1.45,
                      maxHeight: "48vh",
                      overflow: "auto",
                      color: "var(--tx)",
                    }}
                  >
                    {JSON.stringify(detail?.documents || { user }, null, 2)}
                  </pre>
                )}
              </div>
            )}

            {/* Clean Moderation Actions (Suspend / Blacklist) */}
            {!isSelf && student.role !== "admin" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => onToggleStatus(student)}
                >
                  {student.status === "Active"
                    ? "Suspend User"
                    : student.status === "Pending"
                    ? "Approve User"
                    : "Reactivate User"}
                </button>
                <button
                  type="button"
                  className="ghost"
                  style={{
                    color: student.status === "Blacklisted" ? "var(--e)" : "var(--h)",
                    borderColor:
                      student.status === "Blacklisted"
                        ? "color-mix(in srgb, var(--e) 40%, var(--line))"
                        : "color-mix(in srgb, var(--h) 40%, var(--line))",
                  }}
                  onClick={() => onBlacklist(student)}
                >
                  {student.status === "Blacklisted" ? "Remove Blacklist" : "Blacklist User"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
