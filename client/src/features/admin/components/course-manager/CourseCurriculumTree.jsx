import { useState } from "react";

const LESSON_BADGE = {
  youtube: { label: "Video", cls: "bg-[#8b7cf6]/15 text-[#a78bfa] border-[#8b7cf6]/30" },
  pdf: { label: "PDF", cls: "bg-[#fbbf24]/15 text-[#fbbf24] border-[#fbbf24]/30" },
  text: { label: "Notes", cls: "bg-[#34d399]/15 text-[#34d399] border-[#34d399]/30" },
  tool: { label: "Tool", cls: "bg-[#38bdf8]/15 text-[#38bdf8] border-[#38bdf8]/30" },
};

export default function CourseCurriculumTree({
  nodes,
  selectedId,
  editorMode,
  expanded,
  onToggleExpand,
  onExpandAll,
  onCollapseAll,
  onSelectCourseSettings,
  onSelectNode,
  onSelectQuiz,
  onAddRootTopic,
  onAddSubtopic,
  onAddLesson,
  onMoveNode,
  onDeleteNode,
}) {
  const [treeSearch, setTreeSearch] = useState("");
  const q = treeSearch.trim().toLowerCase();

  const matchesSearch = (node) => {
    if (!q) return true;
    if ((node.title || "").toLowerCase().includes(q)) return true;
    if (node.type === "folder" && Array.isArray(node.children)) {
      return node.children.some(matchesSearch);
    }
    return false;
  };

  const renderNodes = (list = [], depth = 0) =>
    list.map((node, idx) => {
      if (!matchesSearch(node)) return null;

      const isFirst = idx === 0;
      const isLast = idx === list.length - 1;

      if (node.type === "folder") {
        const isOpen = q ? true : Boolean(expanded[node.id]);
        const isSelected = selectedId === node.id && editorMode === "node";
        const isQuizSelected = selectedId === node.id && editorMode === "quiz";
        const childCount = node.children?.length || 0;
        const quizCount = node.quiz?.questions?.length || 0;

        return (
          <div key={node.id} className="space-y-1">
            <div
              className={`group flex items-center gap-1.5 rounded-xl border px-2.5 py-2 transition ${
                isSelected
                  ? "border-[#8b7cf6]/60 bg-[#8b7cf6]/10"
                  : "border-transparent hover:border-[#232329] hover:bg-[#17171b]"
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleExpand(node.id)}
                aria-label={isOpen ? "Collapse folder" : "Expand folder"}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[#8d8d98] hover:bg-[#232329] hover:text-white"
              >
                <span className={`text-[10px] transition-transform ${isOpen ? "rotate-90" : ""}`}>
                  ▶
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectNode(node.id)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-white">
                    {node.title || "Untitled Folder"}
                  </span>
                  <span className="shrink-0 rounded bg-[#1d1d24] px-1.5 py-0.5 text-[10px] font-semibold text-[#8d8d98]">
                    {depth === 0 ? "Topic" : `Sub ${depth}`}
                  </span>
                </div>
                <div className="text-[11px] text-[#6b6b76]">
                  {childCount} {childCount === 1 ? "item" : "items"}
                  {quizCount > 0 ? ` · ${quizCount} quiz Qs` : ""}
                </div>
              </button>

              {/* Inline quick actions */}
              <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                <button
                  type="button"
                  title="Add subtopic inside"
                  onClick={() => onAddSubtopic(node.id)}
                  className="rounded-md px-1.5 py-1 text-[10px] font-bold text-[#a1a1aa] hover:bg-[#232329] hover:text-white"
                >
                  +Sub
                </button>
                <button
                  type="button"
                  title="Add lesson inside"
                  onClick={() => onAddLesson(node.id, "youtube")}
                  className="rounded-md px-1.5 py-1 text-[10px] font-bold text-[#a1a1aa] hover:bg-[#232329] hover:text-white"
                >
                  +Les
                </button>
                <button
                  type="button"
                  disabled={isFirst}
                  title="Move up"
                  onClick={() => onMoveNode(node.id, "up")}
                  className="rounded-md px-1 py-1 text-[10px] text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={isLast}
                  title="Move down"
                  onClick={() => onMoveNode(node.id, "down")}
                  className="rounded-md px-1 py-1 text-[10px] text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  title="Delete folder"
                  onClick={() => onDeleteNode(node.id, node.title)}
                  className="rounded-md px-1.5 py-1 text-[10px] text-[#8d8d98] hover:bg-[#fb7185]/15 hover:text-[#fb7185]"
                >
                  ✕
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="ml-3.5 space-y-1 border-l border-[#232329] pl-2.5">
                {node.children?.length > 0 ? (
                  renderNodes(node.children, depth + 1)
                ) : (
                  <div className="rounded-lg border border-dashed border-[#232329] px-3 py-2 text-[11px] text-[#6b6b76]">
                    Empty folder — add a subtopic or lesson above
                  </div>
                )}

                {/* Topic Quiz Entry */}
                <button
                  type="button"
                  onClick={() => onSelectQuiz(node.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-xs transition ${
                    isQuizSelected
                      ? "border-[#34d399]/60 bg-[#34d399]/10 text-[#34d399]"
                      : "border-transparent text-[#8d8d98] hover:border-[#232329] hover:bg-[#17171b] hover:text-white"
                  }`}
                >
                  <span className="font-semibold">
                    {quizCount > 0 ? "Practice Quiz" : "+ Add Practice Quiz"}
                  </span>
                  {quizCount > 0 && (
                    <span className="rounded-full bg-[#34d399]/15 px-2 py-0.5 text-[10px] font-bold text-[#34d399]">
                      {quizCount} Qs
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        );
      }

      // Lesson item
      const badge = LESSON_BADGE[node.contentType] || LESSON_BADGE.text;
      const isSelected = selectedId === node.id && editorMode === "node";

      return (
        <div
          key={node.id}
          className={`group flex items-center gap-2 rounded-xl border px-2.5 py-2 transition ${
            isSelected
              ? "border-[#8b7cf6]/60 bg-[#8b7cf6]/10"
              : "border-transparent hover:border-[#232329] hover:bg-[#17171b]"
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectNode(node.id)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <span
              className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
            >
              {badge.label}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-[#e4e4e7]">
                {node.title || "Untitled Lesson"}
              </span>
              <span className="block text-[10.5px] text-[#6b6b76]">
                {node.durationMinutes || 10} min
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              disabled={isFirst}
              title="Move up"
              onClick={() => onMoveNode(node.id, "up")}
              className="rounded-md px-1 py-1 text-[10px] text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
            >
              ↑
            </button>
            <button
              type="button"
              disabled={isLast}
              title="Move down"
              onClick={() => onMoveNode(node.id, "down")}
              className="rounded-md px-1 py-1 text-[10px] text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
            >
              ↓
            </button>
            <button
              type="button"
              title="Delete lesson"
              onClick={() => onDeleteNode(node.id, node.title)}
              className="rounded-md px-1.5 py-1 text-[10px] text-[#8d8d98] hover:bg-[#fb7185]/15 hover:text-[#fb7185]"
            >
              ✕
            </button>
          </div>
        </div>
      );
    });

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-[#232329] bg-[#111114] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold tracking-tight text-white">
          Curriculum Tree
        </h3>
        <button
          type="button"
          onClick={onAddRootTopic}
          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#09090b] transition hover:opacity-90"
        >
          + Topic
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="search"
          value={treeSearch}
          onChange={(e) => setTreeSearch(e.target.value)}
          placeholder="Filter topics or lessons..."
          className="min-w-0 flex-1 rounded-lg border border-[#232329] bg-[#17171b] px-2.5 py-1.5 text-xs text-white placeholder-[#6b6b76] outline-none focus:border-[#8b7cf6]"
        />
        <button
          type="button"
          onClick={onExpandAll}
          className="rounded-lg border border-[#232329] px-2 py-1.5 text-[10.5px] font-semibold text-[#8d8d98] hover:text-white"
          title="Expand all"
        >
          Expand
        </button>
        <button
          type="button"
          onClick={onCollapseAll}
          className="rounded-lg border border-[#232329] px-2 py-1.5 text-[10.5px] font-semibold text-[#8d8d98] hover:text-white"
          title="Collapse all"
        >
          Collapse
        </button>
      </div>

      {/* Course Settings entry */}
      <button
        type="button"
        onClick={onSelectCourseSettings}
        className={`mt-3 flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
          editorMode === "course"
            ? "border-[#8b7cf6]/60 bg-[#8b7cf6]/10 text-white"
            : "border-[#232329] bg-[#17171b] text-[#a1a1aa] hover:text-white"
        }`}
      >
        <span>Course Settings & Overview</span>
        <span className="text-[10px] text-[#8d8d98]">Edit</span>
      </button>

      {/* Tree list */}
      <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
        {nodes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#232329] p-6 text-center text-xs text-[#8d8d98]">
            No topics yet. Click <b>+ Topic</b> to create your first module.
          </div>
        ) : (
          renderNodes(nodes, 0)
        )}
      </div>
    </aside>
  );
}
