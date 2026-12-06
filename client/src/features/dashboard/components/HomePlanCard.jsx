import { BASE_USER, Icon, PATHS } from "../data/homeData";

export default function HomePlanCard({
  tasks,
  doneCount,
  planPct,
  newTask,
  setNewTask,
  toggleTask,
  addTask,
  removeTask,
}) {
  return (
    <div className="card plan">
      <div className="ph">
        <div>
          <h3>
            <Icon>{PATHS.chk}</Icon>
            Today&apos;s plan
          </h3>
          <div className="sub">
            {doneCount === tasks.length
              ? "All done. Your streak is safe."
              : `${doneCount} of ${tasks.length} done · keep your ${BASE_USER.streak}-day streak`}
          </div>
        </div>
        <div className="ring" style={{ "--p": planPct }}>
          <i>{planPct}%</i>
        </div>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {tasks.map(([label, done, ic], idx) => (
          <div
            key={`${label}-${idx}`}
            role="button"
            tabIndex={0}
            className={`task${done ? " d" : ""}`}
            onClick={() => toggleTask(idx)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleTask(idx);
              }
            }}
          >
            <span className="cb">
              <Icon>{PATHS.chk}</Icon>
            </span>
            <span className="t-txt" style={{ flex: 1 }}>
              {label}
            </span>
            <Icon>{PATHS[ic] || PATHS.list}</Icon>
            <button
              type="button"
              className="task-del"
              aria-label={`Remove ${label}`}
              onClick={(e) => removeTask(e, idx)}
            >
              <Icon>{PATHS.x}</Icon>
            </button>
          </div>
        ))}
      </div>

      <form className="task-add" onSubmit={addTask}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a task for today..."
        />
        <button type="submit" disabled={!newTask.trim()}>
          Add
        </button>
      </form>
    </div>
  );
}
