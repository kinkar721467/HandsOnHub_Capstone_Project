import { Link } from "react-router-dom";

export default function HomeCvBanner({ cvStatus, onDismiss }) {
  return (
    <section className="card cv-banner">
      <div className="cv-banner-left">
        <div className="cv-banner-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M12 18v-6" />
            <path d="m9 15 3-3 3 3" />
          </svg>
        </div>

        <div className="cv-banner-copy">
          <div className="cv-banner-title-row">
            <strong>
              {cvStatus.hasCv
                ? `CV uploaded — ${cvStatus.missing} profile field${cvStatus.missing === 1 ? "" : "s"} need manual input`
                : "Smart CV / Resume Auto-Fill"}
            </strong>
            <span className="cv-banner-badge">
              {cvStatus.hasCv ? `${cvStatus.percent}% complete` : "New"}
            </span>
          </div>
          <p className="cv-banner-sub">
            {cvStatus.hasCv
              ? "Review your auto-filled details and complete any missing fields manually."
              : "Upload your PDF or DOCX resume to auto-fill your education, skills, experience, projects & links."}
          </p>
        </div>
      </div>

      <div className="cv-banner-actions">
        <Link to="/dashboard/profile?uploadCv=1" className="cv-banner-cta">
          {cvStatus.hasCv ? "Complete Profile →" : "Upload CV & Auto-Fill →"}
        </Link>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss CV banner"
          className="cv-banner-dismiss"
        >
          ✕
        </button>
      </div>
    </section>
  );
}
