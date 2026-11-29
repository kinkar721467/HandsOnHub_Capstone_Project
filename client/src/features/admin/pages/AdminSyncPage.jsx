import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import { formatNum } from "../data/adminData";

export default function AdminSyncPage() {
  const { sync, syncPlatform, syncAllPlatforms } = useAdmin();
  const healthyCount = sync.filter((s) => s.status === "Healthy").length;

  return (
    <>
      <div className="ph">
        <div>
          <h2>Platform sync</h2>
          <div className="sub">
            {healthyCount} of {sync.length} integrations healthy
          </div>
        </div>
        <button type="button" className="btn" onClick={syncAllPlatforms}>
          <AdminIcon>{ADMIN_PATHS.sync}</AdminIcon>
          Sync all
        </button>
      </div>

      <div className="card">
        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Connected users</th>
                <th>Last sync</th>
                <th>Success rate</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sync.map((s) => {
                const barColor =
                  s.rate > 90 ? "var(--e)" : s.rate > 70 ? "var(--m)" : "var(--h)";
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="who">
                        <div
                          className="av"
                          style={{ background: s.color, borderRadius: 11 }}
                        >
                          {s.abbr}
                        </div>
                        <b>{s.name}</b>
                      </div>
                    </td>
                    <td>{formatNum(s.connected)}</td>
                    <td>{s.lastSync}</td>
                    <td>
                      <div className="bar">
                        <div className="trk" style={{ width: 90 }}>
                          <i
                            style={{
                              width: `${s.rate}%`,
                              background: barColor,
                            }}
                          />
                        </div>
                        <b>{s.rate}%</b>
                      </div>
                    </td>
                    <td>
                      <span className={`pill p-${s.status}`}>{s.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => syncPlatform(s.id)}
                      >
                        Sync now
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
