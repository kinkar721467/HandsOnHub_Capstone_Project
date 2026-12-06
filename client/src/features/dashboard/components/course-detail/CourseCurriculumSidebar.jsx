import { IC, P, TY } from "./courseDetailIcons";

function countTopicProgress(node, completedSet) {
  const ids = [];
  const walk = (n) => {
    for (const c of n.children || []) {
      if (c.type === "lesson") ids.push(c.id);
      else if (c.type === "folder") walk(c);
    }
    if (n.quiz?.questions?.length > 0) ids.push(`quiz::${n.id}`);
  };
  walk(node);
  const done = ids.filter((id) => completedSet.has(id)).length;
  return { done, total: ids.length };
}

export default function CourseCurriculumSidebar({
  nodes,
  flatItems,
  activeId,
  completedSet,
  openFolders,
  onToggleFolder,
  onSelectItem,
  drawerOpen,
  onCloseDrawer,
}) {
  const doneCount = flatItems.filter((i) => completedSet.has(i.id)).length;
  const pct =
    flatItems.length > 0 ? Math.round((doneCount / flatItems.length) * 100) : 0;

  const renderRow = (item) => {
    const ty = TY[item.kind] || TY.text;
    const isDone = completedSet.has(item.id);
    const isCurrent = item.id === activeId;

    return (
      <button
        key={item.id}
        type="button"
        aria-current={isCurrent ? "true" : undefined}
        onClick={() => onSelectItem(item.id)}
        className={`mb-1 flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
          isCurrent
            ? "border-[#8b7cf6]/50 bg-[#8b7cf6]/10"
            : "border-transparent hover:bg-[#17171b]"
        }`}
      >
        <span
          className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[11px]"
          style={{ backgroundColor: `${ty.a}22`, color: ty.a }}
        >
          <IC path={ty.ic} className="h-[17px] w-[17px]" />
          {isDone && (
            <span className="absolute -right-1 -bottom-1 grid h-4 w-4 place-items-center rounded-full bg-[#34d399] text-[10px] font-extrabold text-[#09090b]">
              ✓
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-[13.5px] font-semibold leading-snug text-white">
            {item.title}
          </b>
          <small className="block text-xs text-[#8d8d98]">
            {ty.n}
            {item.durationMinutes ? ` · ${item.durationMinutes} min` : ""}
          </small>
        </span>
      </button>
    );
  };

  const renderFolderChildren = (children = [], parentTopic = null) => {
    const out = [];
    for (const child of children || []) {
      if (child.type === "folder") {
        out.push(
          <div key={child.id}>
            <div className="px-1.5 pt-2 pb-1 text-xs font-bold text-[#8d8d98]">
              {child.title}
            </div>
            {renderFolderChildren(child.children || [], child)}
          </div>
        );
      } else if (child.type === "lesson") {
        const item = flatItems.find((i) => i.id === child.id);
        if (item) out.push(renderRow(item));
      }
    }

    if (parentTopic?.quiz?.questions?.length > 0) {
      const qItem = flatItems.find((i) => i.id === `quiz::${parentTopic.id}`);
      if (qItem) out.push(renderRow(qItem));
    }

    return out;
  };

  return (
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/55 lg:hidden"
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Course curriculum"
        className={`fixed inset-y-0 right-0 z-40 w-[min(400px,92vw)] overflow-y-auto border-l border-[#232329] bg-[#111114] p-5 transition-transform duration-200 lg:sticky lg:top-4 lg:z-10 lg:max-h-[calc(100vh-104px)] lg:w-auto lg:translate-x-0 lg:rounded-2xl lg:border ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          type="button"
          aria-label="Close curriculum"
          onClick={onCloseDrawer}
          className="mb-3 ml-auto grid h-9 w-9 place-items-center rounded-xl border border-[#232329] bg-[#17171b] text-white lg:hidden"
        >
          <IC path={P.x} />
        </button>

        <div className="mb-4 flex items-center gap-3.5">
          <div
            className="hoh-cd-ring-sm"
            style={{ "--p": pct, "--c": "#8b7cf6" }}
          >
            <i>{pct}%</i>
          </div>
          <div>
            <b className="block text-base font-bold text-[#f5f5f7]">Course curriculum</b>
            <span className="text-xs text-[#8d8d98]">
              {doneCount} of {flatItems.length} lessons
            </span>
          </div>
        </div>

        <div className="space-y-1">
          {(nodes || []).map((topic) => {
            const isOpen = Boolean(openFolders[topic.id]);
            const counts = countTopicProgress(topic, completedSet);
            return (
              <div key={topic.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => onToggleFolder(topic.id)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-1.5 py-2.5 text-left text-sm font-bold text-white transition hover:bg-[#17171b]"
                >
                  <IC
                    path={P.r}
                    className={`h-4 w-4 text-[#8d8d98] transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate">{topic.title}</span>
                  <small className="text-xs font-semibold text-[#8d8d98]">
                    {counts.done}/{counts.total}
                  </small>
                </button>
                {isOpen && (
                  <div className="my-1 ml-3.5 border-l border-[#232329] pl-3">
                    {renderFolderChildren(topic.children, topic)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
