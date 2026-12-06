import { BASE_SKILLS, SKILL_PLANS } from "../data/jobsData";

export function loadInitialSkills() {
  const skills = new Set(BASE_SKILLS);
  try {
    const raw = localStorage.getItem("hoh-profile");
    if (raw) {
      const parsed = JSON.parse(raw);
      const sk = parsed?.skills ?? {};
      Object.values(sk).forEach((val) => {
        if (typeof val === "string") {
          val
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((s) => skills.add(s));
        }
      });
    }
  } catch {
    // ignore storage errors
  }
  return skills;
}

export const Icon = ({ children }) => (
  <svg className="ic" viewBox="0 0 24 24">
    {children}
  </svg>
);

export const ICONS = {
  brief: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20c1-4 4-5 7-5s6 1 7 5M16 4a3.5 3.5 0 010 7M22 20c0-3-2-5-4-5.5" />
    </>
  ),
  star: <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8z" />,
  pct: (
    <>
      <path d="M19 5L5 19" />
      <circle cx="7" cy="7" r="2.5" />
      <circle cx="17" cy="17" r="2.5" />
    </>
  ),
  list: <path d="M4 7h16M4 12h10M4 17h6" />,
  road: <path d="M5 21V4M5 5h11l-2 4 2 4H5" />,
  chk: <path d="M5 12l5 5 9-10" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  download: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />,
};

export function computeScore(job, skillSet) {
  let total = 0;
  let gained = 0;
  job.req.forEach((s) => {
    total += 2;
    if (skillSet.has(s)) gained += 2;
  });
  job.nice.forEach((s) => {
    total += 1;
    if (skillSet.has(s)) gained += 1;
  });
  return total ? Math.round((gained / total) * 100) : 0;
}

export function scoreColor(s) {
  return s >= 85 ? "var(--e)" : s >= 65 ? "var(--m)" : "var(--h)";
}

export function buildPlan(job, skillSet) {
  const S = new Set(skillSet);
  const miss = [
    ...job.req.filter((s) => !S.has(s)),
    ...job.nice.filter((s) => !S.has(s)),
  ];
  let w = 0;
  const steps = miss.map((s) => {
    const [weeks, action] = SKILL_PLANS[s] ?? [3, `Build a small project using ${s}`];
    w += weeks;
    S.add(s);
    return {
      s,
      w: weeks,
      t: w,
      a: action,
      m: computeScore(job, S),
      req: job.req.includes(s),
    };
  });
  return { steps, w, final: computeScore(job, S) };
}

export function MatchRing({ score, big = false }) {
  return (
    <div
      className={`ring${big ? " big" : ""}`}
      style={{ "--p": score, "--c": scoreColor(score) }}
    >
      <i>{score}%</i>
    </div>
  );
}

export function exportJobPdf(job, mySkills) {
  const s = computeScore(job, mySkills);
  const p = buildPlan(job, mySkills);
  const w = window.open("", "_blank", "width=820,height=900");
  if (!w) return;
  const reqHtml = job.req
    .map((x) => `<li><b>${mySkills.has(x) ? "[Have]" : "[Gap]"}</b> ${x} (required)</li>`)
    .join("");
  const niceHtml = job.nice
    .map((x) => `<li><b>${mySkills.has(x) ? "[Have]" : "[Gap]"}</b> ${x} (bonus)</li>`)
    .join("");
  const planHtml = p.steps.length
    ? `<p>About <b>${p.w} weeks</b> to move from ${s}% to <b>${p.final}%</b> match.</p><ol>${p.steps
        .map((x) => `<li><b>${x.s}</b> — ${x.w} wk, done by week ${x.t}, match ${x.m}%<br/><small>${x.a}</small></li>`)
        .join("")}</ol>`
    : `<p>You meet every requirement. Practise mock interviews for ${job.co}.</p>`;

  w.document.write(`<!doctype html><html><head><title>${job.co} - ${job.role}</title>
    <style>body{font-family:system-ui,sans-serif;max-width:720px;margin:36px auto;color:#18181b;line-height:1.55}
    .hdr{background:#111114;color:#fff;padding:24px;border-radius:14px;display:flex;justify-content:space-between;align-items:center}
    h1{margin:0;font-size:20px}h2{color:#6d5be8;font-size:14px;margin:22px 0 6px;text-transform:uppercase;letter-spacing:.05em}
    ul,ol{padding-left:20px}li{margin:4px 0}</style></head><body>
    <div class="hdr"><div><h1>${job.role}</h1><div>${job.co} · ${job.loc} · ${job.mode}</div></div>
    <div style="text-align:right"><div style="font-size:24px;font-weight:800;color:#34d399">${s}%</div><small>MATCH</small></div></div>
    <p><b>Salary:</b> ₹${job.lpa} LPA &nbsp;|&nbsp; <b>Experience:</b> ${job.exp} &nbsp;|&nbsp; <b>Type:</b> ${job.type}</p>
    <h2>About the role</h2><p>${job.desc}</p>
    <h2>What you will do</h2><ul>${job.resp.map((r) => `<li>${r}</li>`).join("")}</ul>
    <h2>Your skill fit</h2><ul>${reqHtml}${niceHtml}</ul>
    <h2>Progression plan</h2>${planHtml}
    <script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
}
