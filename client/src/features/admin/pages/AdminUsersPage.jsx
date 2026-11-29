import { useMemo, useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import AdminModal from "../components/AdminModal";
import UserDetailDrawer from "../components/UserDetailDrawer";
import { avatarColor, initials } from "../data/adminData";

const PAGE_SIZE = 7;

export default function AdminUsersPage() {
  const {
    users,
    searchQuery,
    setSearchQuery,
    userFilter,
    setUserFilter,
    toggleUserStatus,
    toggleUserPlan,
    inviteUser,
    showToast,
  } = useAdmin();

  const [page, setPage] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (userFilter !== "All" && u.status !== userFilter) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.college}`.toLowerCase().includes(q);
    });
  }, [users, userFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const pageRows = filtered.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );

  const selectedUser = useMemo(
    () => users.find((u) => u.email === selectedEmail) ?? null,
    [users, selectedEmail]
  );

  return (
    <>
      <div className="ph">
        <div>
          <h2>Users</h2>
          <div className="sub">{users.length} students on the platform</div>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setModalOpen(true)}
        >
          <AdminIcon>{ADMIN_PATHS.plus}</AdminIcon>
          Invite user
        </button>
      </div>

      <div className="card">
        <div className="bar" style={{ marginBottom: 14 }}>
          <label className="inp">
            <AdminIcon>{ADMIN_PATHS.search}</AdminIcon>
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search name, email or college"
            />
          </label>
          {["All", "Active", "Pending", "Suspended"].map((f) => (
            <button
              key={f}
              type="button"
              className={`fl${userFilter === f ? " on" : ""}`}
              onClick={() => {
                setUserFilter(f);
                setPage(0);
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>College</th>
                <th>Solved</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((u) => (
                  <tr
                    key={u.email}
                    className="cl"
                    onClick={() => setSelectedEmail(u.email)}
                  >
                    <td>
                      <div className="who">
                        <div
                          className="av"
                          style={{ background: avatarColor(u.name) }}
                        >
                          {initials(u.name)}
                        </div>
                        <div>
                          <b>{u.name}</b>
                          <small>{u.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{u.college}</td>
                    <td>
                      <b>{u.solved}</b>
                    </td>
                    <td>
                      <span className={`pill p-${u.plan}`}>{u.plan}</span>
                    </td>
                    <td>
                      <span className={`pill p-${u.status}`}>{u.status}</span>
                    </td>
                    <td>{u.joined}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      color: "var(--mu)",
                      padding: 28,
                    }}
                  >
                    No users match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pg">
          <span>
            Showing {filtered.length ? currentPage * PAGE_SIZE + 1 : 0}–
            {Math.min(filtered.length, currentPage * PAGE_SIZE + PAGE_SIZE)} of{" "}
            {filtered.length}
          </span>
          <div className="bar">
            <button
              type="button"
              className="ghost"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="ghost"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <UserDetailDrawer
        user={selectedUser}
        onClose={() => setSelectedEmail(null)}
        onToggleStatus={(u) => {
          toggleUserStatus(u);
          setSelectedEmail(null);
        }}
        onTogglePlan={(u) => toggleUserPlan(u)}
        onResetPassword={(u) => showToast(`Reset link sent to ${u.email}`)}
      />

      <AdminModal
        open={modalOpen}
        title="Invite a student"
        fields={[
          { label: "Full name", placeholder: "e.g. Riya Kapoor" },
          { label: "Email", placeholder: "riya@college.edu" },
          { label: "College", placeholder: "College name" },
        ]}
        onClose={() => setModalOpen(false)}
        onSave={([name, email, college]) =>
          inviteUser({ name, email, college })
        }
      />
    </>
  );
}
