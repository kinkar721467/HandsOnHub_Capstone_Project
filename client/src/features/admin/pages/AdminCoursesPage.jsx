import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { ADMIN_PATHS, AdminIcon } from "../components/AdminIcons";
import AdminModal from "../components/AdminModal";
import { formatNum } from "../data/adminData";

export default function AdminCoursesPage() {
  const { courses, toggleCourseStatus, createCourse } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="ph">
        <div>
          <h2>Courses</h2>
          <div className="sub">Create, publish and track course performance</div>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => setModalOpen(true)}
        >
          <AdminIcon>{ADMIN_PATHS.plus}</AdminIcon>
          New course
        </button>
      </div>

      <div className="card">
        <div className="tw">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Lessons</th>
                <th>Enrolled</th>
                <th>Completion</th>
                <th>Status</th>
                <th>Published</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => {
                const isPub = c.status === "Published";
                return (
                  <tr key={c.id}>
                    <td>
                      <b>{c.title}</b>
                      <br />
                      <small className="sub">{c.category}</small>
                    </td>
                    <td>{c.lessons}</td>
                    <td>{formatNum(c.enrolled)}</td>
                    <td>
                      <div className="bar">
                        <div className="trk" style={{ width: 90 }}>
                          <i style={{ width: `${c.completion}%` }} />
                        </div>
                        <b>{c.completion}%</b>
                      </div>
                    </td>
                    <td>
                      <span className={`pill p-${c.status}`}>{c.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`sw${isPub ? " on" : ""}`}
                        role="switch"
                        aria-checked={isPub}
                        aria-label="Toggle publish"
                        onClick={() => toggleCourseStatus(c.id)}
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
        title="New course"
        fields={[
          { label: "Title", placeholder: "e.g. Operating Systems Core" },
          {
            label: "Category",
            options: [
              "DSA",
              "Web Dev",
              "Backend",
              "Architecture",
              "Programming",
              "CS Core",
            ],
          },
        ]}
        onClose={() => setModalOpen(false)}
        onSave={([title, category]) => createCourse({ title, category })}
      />
    </>
  );
}
