import { SectionTitle } from "../data/overviewData";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export default function OverviewActivitySection({
  subs = 0,
  active = 0,
  heatCells = [],
  year = "",
  setYear,
  setMonth,
  availableYears = [],
  readOnly = false,
}) {
  const groups = [];
  let current = null;
  for (let idx = 0; idx < heatCells.length; idx += 1) {
    const cell = heatCells[idx];
    const monthKey = cell.date ? cell.date.slice(0, 7) : "empty";
    if (!current || current.key !== monthKey) {
      const monthNum = cell.date ? Number(cell.date.slice(5, 7)) : 0;
      current = {
        key: monthKey,
        label: monthNum ? MONTH_NAMES[monthNum - 1] : "",
        cells: [],
      };
      groups.push(current);
    }
    current.cells.push(cell);
  }

  return (
    <section className="card">
      <div className="hd" style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <SectionTitle title="Activity" />
          <div className="sub">
            {subs} submissions {year ? `in ${year}` : "in the past year"} · {active} active days
          </div>
        </div>
        {!readOnly && setYear && (
          <div>
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setMonth?.("");
              }}
              aria-label="Filter activity by year"
              className="ghost"
              style={{ cursor: "pointer" }}
            >
              <option value="" style={{ background: "#111", color: "#fff" }}>
                Last 365 days
              </option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr} style={{ background: "#111", color: "#fff" }}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="heat-wrap">
        <div className="heat-months-grid" role="img" aria-label="Submission heatmap">
          {groups.map((g, gIdx) => (
            <div key={`${g.key}-${gIdx}`} className="heat-month-block">
              <div className="heat">
                {g.cells.map((cell, cIdx) => (
                  <i
                    key={cell.date || `${gIdx}-${cIdx}`}
                    data-l={cell.level}
                    title={
                      cell.date
                        ? `${cell.count} submission${cell.count === 1 ? "" : "s"} on ${cell.date}`
                        : "No activity"
                    }
                  />
                ))}
              </div>
              {g.label && <span className="heat-month-label">{g.label}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="heat-legend" aria-hidden="true">
        <span>Less</span>
        <i data-l="0" />
        <i data-l="1" />
        <i data-l="2" />
        <i data-l="3" />
        <i data-l="4" />
        <span>More</span>
      </div>
    </section>
  );
}
