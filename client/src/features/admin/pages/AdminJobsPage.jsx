import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  createAdminJobApi,
  deleteAdminJobApi,
  listAdminJobsApi,
  updateAdminJobApi,
  updateAdminJobStatusApi,
} from "../api/admin.api";
import AdminJobModal from "../components/job-manager/AdminJobModal";

export default function AdminJobsPage() {
  const { showToast } = useAdmin();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalJob, setModalJob] = useState(null); // null | {} (new) | job object (edit)

  const loadJobs = useCallback(async (notify = false) => {
    setLoading(true);
    try {
      const { data } = await listAdminJobsApi();
      setJobs(Array.isArray(data?.data) ? data.data : []);
      if (notify) showToast("Job profiles refreshed");
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to load job profiles.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (statusFilter !== "All" && j.status !== statusFilter) return false;
      if (!q) return true;
      return `${j.role} ${j.co} ${j.loc} ${(j.req || []).join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, query, statusFilter]);

  const counts = useMemo(() => {
    const published = jobs.filter((j) => j.status === "Published").length;
    return { total: jobs.length, published, draft: jobs.length - published };
  }, [jobs]);

  const handleSaveJob = async (payload, editId) => {
    if (editId) {
      const { data } = await updateAdminJobApi(editId, payload);
      if (data?.data) {
        setJobs((prev) => prev.map((j) => (j.id === editId ? data.data : j)));
        showToast(`${data.data.role} updated`);
      }
    } else {
      const { data } = await createAdminJobApi(payload);
      if (data?.data) {
        setJobs((prev) => [data.data, ...prev]);
        showToast(`${data.data.role} created`);
      }
    }
  };

  const handleToggleStatus = async (job) => {
    const next = job.status === "Published" ? "Draft" : "Published";
    try {
      const { data } = await updateAdminJobStatusApi(job.id, next);
      if (data?.data) {
        setJobs((prev) => prev.map((j) => (j.id === job.id ? data.data : j)));
        showToast(`${job.role} is now ${next}`);
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.role} at ${job.co}"?`)) return;
    try {
      await deleteAdminJobApi(job.id);
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
      showToast(`${job.role} deleted`);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to delete job profile.");
    }
  };

  return (
    <div className="space-y-6 text-[#f5f5f7]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Job Profiles Manager
          </h2>
          <p className="mt-1 text-sm text-[#8d8d98]">
            Publish roles, required skills, and salary details for skill-gap matching.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadJobs(true)}
            className="rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-semibold text-[#d4d4de] hover:text-white"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setModalJob({})}
            className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
          >
            + Add Job Profile
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3.5">
        {[
          { label: "Total Roles", val: counts.total, color: "text-[#8b7cf6]" },
          { label: "Published", val: counts.published, color: "text-[#34d399]" },
          { label: "Drafts", val: counts.draft, color: "text-[#fbbf24]" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#232329] bg-[#111114] p-4"
          >
            <div className="text-xs font-medium text-[#8d8d98]">{s.label}</div>
            <div className={`mt-1 text-2xl font-extrabold ${s.color}`}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {["All", "Published", "Draft"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "border-white bg-white text-[#09090b]"
                  : "border-[#232329] bg-[#111114] text-[#8d8d98] hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search roles, companies, or skills..."
          className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-sm text-white placeholder-[#6b6b76] outline-none focus:border-[#8b7cf6] sm:w-64"
        />
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="rounded-2xl border border-[#232329] bg-[#111114] p-10 text-center text-sm text-[#8d8d98]">
          Loading job profiles…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#232329] bg-[#111114] p-10 text-center text-sm text-[#8d8d98]">
          No job profiles match your filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((j) => (
            <article
              key={j.id}
              className="flex flex-col justify-between rounded-2xl border border-[#232329] bg-[#111114] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white"
                      style={{ backgroundColor: j.c || "#7c3aed" }}
                    >
                      {j.l || j.co?.slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{j.role}</h3>
                      <div className="text-xs text-[#8d8d98]">
                        {j.co} · {j.loc} · {j.mode}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(j)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      j.status === "Published"
                        ? "bg-[#34d399]/15 text-[#34d399]"
                        : "bg-[#fbbf24]/15 text-[#fbbf24]"
                    }`}
                  >
                    {j.status}
                  </button>
                </div>

                <div className="mt-3 text-xs font-semibold text-[#d4d4de]">
                  ₹{j.lpa} LPA · {j.exp} · {j.type}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(j.req || []).slice(0, 5).map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-[#232329] bg-[#17171b] px-2 py-0.5 text-[11px] text-[#a1a1aa]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#1d1d24] pt-3">
                <button
                  type="button"
                  onClick={() => setModalJob(j)}
                  className="flex-1 rounded-xl bg-white py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
                >
                  Edit Role
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(j)}
                  className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-xs font-semibold text-[#8d8d98] hover:text-[#fb7185]"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalJob !== null && (
        <AdminJobModal
          initialJob={modalJob}
          onClose={() => setModalJob(null)}
          onSave={handleSaveJob}
        />
      )}
    </div>
  );
}
