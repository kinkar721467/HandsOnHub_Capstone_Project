import { Link } from "react-router-dom";
import { Icon, PATHS, RECENT_COURSES } from "../data/homeData";

export default function HomeRecentCourses() {
  const featured = RECENT_COURSES[0];
  const featHoursLeft = Math.max(
    1,
    Math.round(featured.hrs * (1 - featured.pct / 100))
  );

  return (
    <section className="card rv">
      <div className="hd">
        <div>
          <h3>
            <Icon>{PATHS.cap}</Icon>
            Pick up where you left off
          </h3>
          <div className="sub">Courses you visited recently</div>
        </div>
        <Link className="link" to="/dashboard/courses" style={{ marginTop: 0 }}>
          All courses
        </Link>
      </div>

      <div className="rvg">
        <article className="feat" style={{ "--g1": featured.color, marginBottom: 0 }}>
          <div className="prg" style={{ "--p": featured.pct }}>
            <div>
              <span>
                {featured.pct}%<small>done</small>
              </span>
            </div>
          </div>
          <div className="fb">
            <div className="lv">Last visited · {featured.last}</div>
            <h4>{featured.title}</h4>
            <div className="nl">
              Up next: <b>{featured.next}</b>
            </div>
            <div className="sgs">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="sg">
                  <i
                    style={{
                      width: `${Math.max(0, Math.min(100, (featured.pct - 25 * i) * 4))}%`,
                    }}
                  />
                </span>
              ))}
            </div>
            <div className="ff">
              <Link className="go" to="/dashboard/courses">
                <Icon>{PATHS.play}</Icon>
                Resume lesson
              </Link>
              <span className="sub">
                About {featHoursLeft}h left
                {featured.pct >= 75 ? " · almost there" : ""}
              </span>
            </div>
          </div>
        </article>

        <div className="rlist">
          {RECENT_COURSES.slice(1).map((c) => (
            <Link
              key={c.title}
              className="ri"
              to="/dashboard/courses"
              style={{ "--g1": c.color }}
            >
              <div className="ti">
                <Icon>{PATHS[c.icon]}</Icon>
              </div>
              <div className="rm">
                <b>{c.title}</b>
                <small>
                  {c.next} · {c.last}
                </small>
                <div className="mb">
                  <span className="sg">
                    <i style={{ width: `${c.pct}%` }} />
                  </span>
                  <span>{c.pct}%</span>
                </div>
              </div>
              <span className="pb" aria-label="Resume">
                <Icon>{PATHS.play}</Icon>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
