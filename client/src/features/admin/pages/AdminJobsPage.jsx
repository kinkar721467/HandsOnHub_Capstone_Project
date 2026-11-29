import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import AdminModal from "../components/AdminModal";

export default function AdminJobsPage() {
  const { jobs, toggleJobStatus, createJob } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="ph">
        <div>
          <h2>Jobs</h2>
          <div className="sub">Post roles and watch applicant counts</div>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setModalOpen(true)}
        >
          <AdminIcon>{ADMIN_PATHS.plus}</AdminIcon>
          Post job
        </button>
      </div>

      <div className="card">
        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Company</th>
                <th>Location</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Open</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => {
                const isOpen = j.status === "Open";
                return (
                  <tr key={j.id}>
                    <td>
                      <b>{j.role}</b>
                    </td>
                    <td>{j.company}</td>
                    <td>{j.location}</td>
                    <td>{j.applicants}</td>
                    <td>
                      <span className={`pill p-${j.status}`}>{j.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`sw${isOpen ? " on" : ""}`}
                        role="switch"
                        aria-checked={isOpen}
                        aria-label="Toggle open"
                        onClick={() => toggleJobStatus(j.id)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        open={modalOpen}
        title="Post a job"
        fields={[
          { label: "Role", placeholder: "e.g. Data Engineer" },
          { label: "Company", placeholder: "Company name" },
          { label: "Location", placeholder: "Bengaluru, Remote" },
        ]}
        onClose={() => setModalOpen(false)}
        onSave={([role, company, location]) =>
          createJob({ role, company, location })
        }
      />
    </>
  );
}
