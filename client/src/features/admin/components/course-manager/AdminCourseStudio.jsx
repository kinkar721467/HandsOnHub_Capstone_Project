import { useEffect, useMemo, useState } from "react";
import {
  listAdminToolsApi,
  updateAdminCourseApi,
  uploadAdminCoursePdfApi,
} from "../../api/admin.api";
import CourseCurriculumTree from "./CourseCurriculumTree";
import LessonContentEditor from "./LessonContentEditor";
import TopicQuizEditor from "./TopicQuizEditor";
import {
  addChildToFolder,
  collectAllFolderIds,
  computeTreeStats,
  createDefaultLesson,
  createDefaultSubtopic,
  createDefaultTopic,
  findNodeInTree,
  getBreadcrumbTrail,
  moveNodeInTree,
  removeNodeFromTree,
  updateNodeInTree,
} from "./courseTreeUtils";

export default function AdminCourseStudio({ course, onBack, onSaved, showToast }) {
  const [meta, setMeta] = useState({
    title: course.title || "",
    category: course.category || "Electrical Engineering",
    subtitle: course.subtitle || "",
    description: course.description || "",
    status: course.status || "Draft",
  });
  const [nodes, setNodes] = useState(() =>
    Array.isArray(course.nodes) ? course.nodes : []
  );
  const [selectedId, setSelectedId] = useState(() => course.nodes?.[0]?.id || null);
  const [editorMode, setEditorMode] = useState(() =>
    course.nodes?.[0]?.id ? "node" : "course"
  );
  const [expanded, setExpanded] = useState(() =>
    collectAllFolderIds(course.nodes || [])
  );
  const [tools, setTools] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);

  useEffect(() => {
    listAdminToolsApi()
      .then(({ data }) => setTools(Array.isArray(data?.data) ? data.data : []))
      .catch(() => {});
  }, []);

  const selectedNode = useMemo(
    () => (selectedId ? findNodeInTree(nodes, selectedId) : null),
    [nodes, selectedId]
  );

  const breadcrumb = useMemo(
    () => (selectedId ? getBreadcrumbTrail(nodes, selectedId) : []),
    [nodes, selectedId]
  );

  const stats = useMemo(() => computeTreeStats(nodes), [nodes]);

  const markNodes = (updater) => {
    setNodes((prev) => updater(prev));
    setDirty(true);
  };

  const handleMetaChange = (patch) => {
    setMeta((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const handleAddRootTopic = () => {
    const newTopic = createDefaultTopic();
    markNodes((prev) => [...prev, newTopic]);
    setExpanded((prev) => ({ ...prev, [newTopic.id]: true }));
    setSelectedId(newTopic.id);
    setEditorMode("node");
  };

  const handleAddSubtopic = (folderId) => {
    const newSub = createDefaultSubtopic();
    markNodes((prev) => addChildToFolder(prev, folderId, newSub));
    setExpanded((prev) => ({ ...prev, [folderId]: true, [newSub.id]: true }));
    setSelectedId(newSub.id);
    setEditorMode("node");
  };

  const handleAddLesson = (folderId, contentType = "youtube") => {
    const newLesson = createDefaultLesson(contentType);
    markNodes((prev) => addChildToFolder(prev, folderId, newLesson));
    setExpanded((prev) => ({ ...prev, [folderId]: true }));
    setSelectedId(newLesson.id);
    setEditorMode("node");
    setMobileTreeOpen(false);
  };

  const handleDeleteNode = (targetId, label) => {
    if (!window.confirm(`Delete "${label || "this item"}"?`)) return;
    markNodes((prev) => removeNodeFromTree(prev, targetId));
    if (selectedId === targetId) {
      setSelectedId(null);
      setEditorMode("course");
    }
  };

  const handleUploadPdf = async (file) => {
    if (!selectedNode || selectedNode.type !== "lesson") return;
    if (file.size > 6 * 1024 * 1024) {
      showToast("PDF file size must be 6 MB or smaller.");
      return;
    }
    setUploadingPdf(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read PDF file."));
        reader.readAsDataURL(file);
      });
      const { data } = await uploadAdminCoursePdfApi(course.id, {
        fileName: file.name,
        dataUrl,
      });
      const uploaded = data?.data;
      if (uploaded?.url) {
        markNodes((prev) =>
          updateNodeInTree(prev, selectedNode.id, (n) => ({
            ...n,
            contentType: "pdf",
            pdfUrl: uploaded.url,
            pdfFileName: uploaded.fileName || file.name,
          }))
        );
        showToast("PDF uploaded");
      }
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || "PDF upload failed.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleDiscard = () => {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setMeta({
      title: course.title || "",
      category: course.category || "Electrical Engineering",
      subtitle: course.subtitle || "",
      description: course.description || "",
      status: course.status || "Draft",
    });
    setNodes(Array.isArray(course.nodes) ? course.nodes : []);
    setDirty(false);
    showToast("Changes discarded");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await updateAdminCourseApi(course.id, {
        ...meta,
        nodes,
      });
      const updated = data?.data;
      if (updated) {
        onSaved(updated);
        setDirty(false);
        showToast("Course saved");
      }
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save course.");
    } finally {
      setSaving(false);
    }
  };

  const handleBackClick = () => {
    if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) {
      return;
    }
    onBack();
  };

  return (
    <div className="space-y-4 text-[#f5f5f7]">
      {/* Studio Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#232329] bg-[#111114] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={handleBackClick}
            className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-semibold text-[#d4d4de] hover:text-white"
          >
            ← Courses
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-base font-extrabold text-white">
                {meta.title || "Untitled Course"}
              </h2>
              <button
                type="button"
                onClick={() =>
                  handleMetaChange({
                    status: meta.status === "Published" ? "Draft" : "Published",
                  })
                }
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                  meta.status === "Published"
                    ? "bg-[#34d399]/15 text-[#34d399]"
                    : "bg-[#fbbf24]/15 text-[#fbbf24]"
                }`}
              >
                {meta.status}
              </button>
            </div>
            <div className="text-[11px] text-[#8d8d98]">
              {stats.topics} topics · {stats.lessons} lessons · {stats.quizzes} quizzes
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileTreeOpen((v) => !v)}
            className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-semibold text-white lg:hidden"
          >
            {mobileTreeOpen ? "Hide Tree" : "Curriculum Tree"}
          </button>

          {dirty && (
            <>
              <span className="rounded-full bg-[#fbbf24]/15 px-2.5 py-1 text-[11px] font-bold text-[#fbbf24]">
                ● Unsaved changes
              </span>
              <button
                type="button"
                onClick={handleDiscard}
                className="rounded-xl border border-[#232329] px-3 py-1.5 text-xs font-semibold text-[#a1a1aa] hover:text-white"
              >
                Discard
              </button>
            </>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="rounded-xl bg-white px-4 py-1.5 text-xs font-bold text-[#09090b] transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* 2-Pane Studio Split */}
      <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        {/* Left Tree */}
        <div className={`${mobileTreeOpen ? "block" : "hidden"} lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-110px)]`}>
          <CourseCurriculumTree
            nodes={nodes}
            selectedId={selectedId}
            editorMode={editorMode}
            expanded={expanded}
            onToggleExpand={(id) =>
              setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            onExpandAll={() => setExpanded(collectAllFolderIds(nodes))}
            onCollapseAll={() => setExpanded({})}
            onSelectCourseSettings={() => {
              setEditorMode("course");
              setMobileTreeOpen(false);
            }}
            onSelectNode={(id) => {
              setSelectedId(id);
              setEditorMode("node");
              setMobileTreeOpen(false);
            }}
            onSelectQuiz={(folderId) => {
              setSelectedId(folderId);
              setEditorMode("quiz");
              setMobileTreeOpen(false);
            }}
            onAddRootTopic={handleAddRootTopic}
            onAddSubtopic={handleAddSubtopic}
            onAddLesson={handleAddLesson}
            onMoveNode={(id, dir) =>
              markNodes((prev) => moveNodeInTree(prev, id, dir))
            }
            onDeleteNode={handleDeleteNode}
          />
        </div>

        {/* Right Contextual Inspector */}
        <div className="rounded-2xl border border-[#232329] bg-[#111114] p-5 sm:p-6">
          {/* Inspector Breadcrumb */}
          {editorMode !== "course" && breadcrumb.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#8d8d98]">
              <button
                type="button"
                onClick={() => setEditorMode("course")}
                className="hover:text-white"
              >
                {meta.title || "Course"}
              </button>
              {breadcrumb.map((b) => (
                <span key={b.id} className="inline-flex items-center gap-1.5">
                  <span>/</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(b.id);
                      setEditorMode("node");
                    }}
                    className="font-semibold text-[#d4d4de] hover:text-white"
                  >
                    {b.title}
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Course Settings Mode */}
          {(editorMode === "course" || !selectedNode) && (
            <div className="space-y-5">
              <div className="border-b border-[#1d1d24] pb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b7cf6]">
                  Course Settings
                </span>
                <h3 className="mt-0.5 text-xl font-extrabold text-white">
                  {meta.title || "Course Overview"}
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#a1a1aa]">
                    Course Title
                  </span>
                  <input
                    value={meta.title}
                    onChange={(e) => handleMetaChange({ title: e.target.value })}
                    className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#a1a1aa]">
                    Category
                  </span>
                  <input
                    value={meta.category}
                    onChange={(e) => handleMetaChange({ category: e.target.value })}
                    className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Short Subtitle
                </span>
                <input
                  value={meta.subtitle}
                  onChange={(e) => handleMetaChange({ subtitle: e.target.value })}
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Course Description
                </span>
                <textarea
                  rows={4}
                  value={meta.description}
                  onChange={(e) => handleMetaChange({ description: e.target.value })}
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] p-3.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
                <div>
                  <div className="text-xs font-bold text-white">Quick Start</div>
                  <div className="text-[11px] text-[#8d8d98]">
                    Add a top-level topic folder to organize subtopics and lessons.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddRootTopic}
                  className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b]"
                >
                  + Add Topic
                </button>
              </div>
            </div>
          )}

          {/* Folder (Topic / Subtopic) Inspector */}
          {editorMode === "node" && selectedNode?.type === "folder" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1d1d24] pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b7cf6]">
                    Folder / Topic
                  </span>
                  <h3 className="mt-0.5 text-xl font-extrabold text-white">
                    {selectedNode.title || "Untitled Folder"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNode(selectedNode.id, selectedNode.title)}
                  className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-semibold text-[#fb7185] hover:border-[#fb7185]/40"
                >
                  Delete Folder
                </button>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Topic / Subtopic Title
                </span>
                <input
                  value={selectedNode.title || ""}
                  onChange={(e) =>
                    markNodes((prev) =>
                      updateNodeInTree(prev, selectedNode.id, (n) => ({
                        ...n,
                        title: e.target.value,
                      }))
                    )
                  }
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#a1a1aa]">
                  Description (optional)
                </span>
                <textarea
                  rows={3}
                  value={selectedNode.description || ""}
                  onChange={(e) =>
                    markNodes((prev) =>
                      updateNodeInTree(prev, selectedNode.id, (n) => ({
                        ...n,
                        description: e.target.value,
                      }))
                    )
                  }
                  placeholder="What will students learn in this topic?"
                  className="w-full rounded-xl border border-[#232329] bg-[#17171b] p-3.5 text-sm text-white outline-none focus:border-[#8b7cf6]"
                />
              </label>

              {/* Quick-add inside this folder */}
              <div className="space-y-3 rounded-2xl border border-[#232329] bg-[#17171b] p-4">
                <div className="text-xs font-bold text-white">
                  Add Content Inside “{selectedNode.title}”
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddSubtopic(selectedNode.id)}
                    className="rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-bold text-white hover:border-[#8b7cf6]"
                  >
                    + Nested Subtopic
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddLesson(selectedNode.id, "youtube")}
                    className="rounded-xl border border-[#8b7cf6]/40 bg-[#8b7cf6]/10 px-3.5 py-2 text-xs font-bold text-[#a78bfa]"
                  >
                    + Video Lesson
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddLesson(selectedNode.id, "pdf")}
                    className="rounded-xl border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-3.5 py-2 text-xs font-bold text-[#fbbf24]"
                  >
                    + PDF Document
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddLesson(selectedNode.id, "text")}
                    className="rounded-xl border border-[#34d399]/40 bg-[#34d399]/10 px-3.5 py-2 text-xs font-bold text-[#34d399]"
                  >
                    + Simple Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddLesson(selectedNode.id, "tool")}
                    className="rounded-xl border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-3.5 py-2 text-xs font-bold text-[#38bdf8]"
                  >
                    + Visualizer / Tool
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("quiz")}
                    className="rounded-xl border border-[#34d399]/40 bg-[#111114] px-3.5 py-2 text-xs font-bold text-[#34d399] hover:bg-[#34d399]/10"
                  >
                    {selectedNode.quiz?.questions?.length
                      ? `Edit Quiz (${selectedNode.quiz.questions.length} Qs)`
                      : "+ Add Practice Quiz"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Topic Quiz Mode */}
          {editorMode === "quiz" && selectedNode?.type === "folder" && (
            <TopicQuizEditor
              folder={selectedNode}
              onUpdateQuiz={(nextQuiz) =>
                markNodes((prev) =>
                  updateNodeInTree(prev, selectedNode.id, (n) => ({
                    ...n,
                    quiz: nextQuiz,
                  }))
                )
              }
            />
          )}

          {/* Lesson Mode */}
          {editorMode === "node" && selectedNode?.type === "lesson" && (
            <LessonContentEditor
              lesson={selectedNode}
              tools={tools}
              uploadingPdf={uploadingPdf}
              onChange={(patch) =>
                markNodes((prev) =>
                  updateNodeInTree(prev, selectedNode.id, (n) => ({
                    ...n,
                    ...patch,
                  }))
                )
              }
              onUploadPdf={handleUploadPdf}
              onDelete={() => handleDeleteNode(selectedNode.id, selectedNode.title)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
