import { useNavigate } from "react-router-dom";
import { getInitials, Icon, PATHS } from "../data/homeData";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

const AVATAR_COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];

export default function HomeLeaderboardCard({
  lbTab,
  selectLbTab,
  lbSubtitle,
  lbRows = [],
  myRank = null,
  lbLoading = false,
  currentUserId = "",
  userCollege = "",
  userCountry = "",
}) {
  const navigate = useNavigate();

  const missingScopeMsg =
    lbTab === "college" && !userCollege
      ? "Add your college in Edit Profile → Education to see college rankings."
      : lbTab === "country" && !userCountry
      ? "Add your country in Edit Profile → Basic Information to see country rankings."
      : "";

  const myInTop = Boolean(
    myRank && lbRows.some((r) => String(r.userId) === String(myRank.userId))
  );
  const displayRows = myRank && !myInTop ? [...lbRows, myRank] : lbRows;

  return (
    <div className="card">
      <div className="hd">
        <div>
          <h3>
            <Icon>{PATHS.rank}</Icon>
            Leaderboard
          </h3>
          <div className="sub">{lbSubtitle}</div>
        </div>
        <div className="tabs">
          {[
            ["college", "College"],
            ["country", "Country"],
            ["global", "Global"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={lbTab === key ? "on" : ""}
              onClick={() => selectLbTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="lb-list">
        {lbLoading ? (
          <div className="sub" style={{ margin: "12px 0" }}>
            Loading rankings…
          </div>
        ) : missingScopeMsg ? (
          <div className="sub" style={{ margin: "12px 0" }}>
            {missingScopeMsg}
          </div>
        ) : displayRows.length === 0 ? (
          <div className="sub" style={{ margin: "12px 0" }}>
            No ranked users yet. Verify a coding platform in Edit Profile → Platform to join the leaderboard.
          </div>
        ) : (
          displayRows.map((row, idx) => {
            const isMe = currentUserId && String(row.userId) === String(currentUserId);
            const name = row.fullName || row.username || "User";
            const avatarUrl = resolveMediaUrl(row.avatar);
            const subText =
              lbTab === "college"
                ? `@${row.username} · ${row.streak || 0}d streak`
                : lbTab === "country"
                ? `${row.college && row.college !== "—" ? `${row.college} · ` : ""}${row.streak || 0}d streak`
                : `${row.country && row.country !== "—" ? `${row.country} · ` : ""}${row.streak || 0}d streak`;

            return (
              <div
                key={`${lbTab}-${row.userId || row.username}-${idx}`}
                className={`lb-row${isMe ? " me" : ""}`}
                role="button"
                tabIndex={0}
                onClick={() => row.username && navigate(`/u/${row.username}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && row.username) navigate(`/u/${row.username}`);
                }}
                style={{ cursor: row.username ? "pointer" : "default" }}
                title={row.username ? `View @${row.username}'s profile` : undefined}
              >
                <div className={`lb-rk${row.rank <= 3 ? ` r${row.rank}` : ""}`}>
                  #{row.rank}
                </div>
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name}
                    className="lb-av"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div
                    className="lb-av"
                    style={{ background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                  >
                    {getInitials(name)}
                  </div>
                )}
                <div className="lb-meta">
                  <b>{isMe ? `${name} (You)` : name}</b>
                  <small>{subText}</small>
                </div>
                <div className="lb-score">
                  <b>{Number(row.totalSolved || 0).toLocaleString("en-IN")} solved</b>
                  <small>{Number(row.score || 0).toLocaleString("en-IN")} pts</small>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
