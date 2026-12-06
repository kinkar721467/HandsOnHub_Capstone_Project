/**
 * Pure immutable helpers for manipulating nested course curriculum trees:
 * Topic (folder) -> Subtopic (folder) -> Nested Subtopic (folder) -> Lesson (lesson).
 */

export function makeId(prefix = "node") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function extractYoutubeId(raw = "") {
  const match = String(raw || "").match(
    /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/
  );
  return match ? match[1] : null;
}

export function toYoutubeEmbedUrl(raw = "") {
  const id = extractYoutubeId(raw);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1` : "";
}

export function findNodeInTree(nodes = [], targetId) {
  for (const n of nodes) {
    if (n.id === targetId) return n;
    if (n.type === "folder" && Array.isArray(n.children)) {
      const found = findNodeInTree(n.children, targetId);
      if (found) return found;
    }
  }
  return null;
}

export function getBreadcrumbTrail(nodes = [], targetId, trail = []) {
  for (const n of nodes) {
    const nextTrail = [...trail, { id: n.id, title: n.title, type: n.type }];
    if (n.id === targetId) return nextTrail;
    if (n.type === "folder" && Array.isArray(n.children)) {
      const found = getBreadcrumbTrail(n.children, targetId, nextTrail);
      if (found) return found;
    }
  }
  return [];
}

export function updateNodeInTree(nodes = [], targetId, updater) {
  return nodes.map((n) => {
    if (n.id === targetId) return updater(n);
    if (n.type === "folder" && Array.isArray(n.children)) {
      return { ...n, children: updateNodeInTree(n.children, targetId, updater) };
    }
    return n;
  });
}

export function removeNodeFromTree(nodes = [], targetId) {
  return nodes
    .filter((n) => n.id !== targetId)
    .map((n) =>
      n.type === "folder" && Array.isArray(n.children)
        ? { ...n, children: removeNodeFromTree(n.children, targetId) }
        : n
    );
}

export function addChildToFolder(nodes = [], folderId, newChild) {
  return nodes.map((n) => {
    if (n.id === folderId && n.type === "folder") {
      return { ...n, children: [...(n.children || []), newChild] };
    }
    if (n.type === "folder" && Array.isArray(n.children)) {
      return { ...n, children: addChildToFolder(n.children, folderId, newChild) };
    }
    return n;
  });
}

export function moveNodeInTree(nodes = [], targetId, direction = "up") {
  const idx = nodes.findIndex((n) => n.id === targetId);
  if (idx !== -1) {
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= nodes.length) return nodes;
    const copy = [...nodes];
    [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
    return copy;
  }

  return nodes.map((n) =>
    n.type === "folder" && Array.isArray(n.children)
      ? { ...n, children: moveNodeInTree(n.children, targetId, direction) }
      : n
  );
}

export function collectAllFolderIds(nodes = []) {
  const map = {};
  const walk = (list) => {
    for (const n of list || []) {
      if (n.type === "folder") {
        map[n.id] = true;
        walk(n.children);
      }
    }
  };
  walk(nodes);
  return map;
}

export function computeTreeStats(nodes = []) {
  let folders = 0;
  let lessons = 0;
  let quizzes = 0;

  const walk = (list) => {
    for (const n of list || []) {
      if (n.type === "folder") {
        folders += 1;
        if (n.quiz?.questions?.length > 0) quizzes += 1;
        walk(n.children);
      } else if (n.type === "lesson") {
        lessons += 1;
      }
    }
  };

  walk(nodes);
  return { topics: nodes.length, folders, lessons, quizzes };
}

export function createDefaultTopic(title = "New Topic") {
  return {
    id: makeId("topic"),
    type: "folder",
    title,
    description: "",
    quiz: null,
    children: [],
  };
}

export function createDefaultSubtopic(title = "New Subtopic") {
  return {
    id: makeId("sub"),
    type: "folder",
    title,
    description: "",
    quiz: null,
    children: [],
  };
}

export function createDefaultLesson(contentType = "youtube") {
  const defaultTitles = {
    youtube: "New Video Lesson",
    pdf: "New PDF Document",
    text: "New Notes Lesson",
    tool: "New Interactive Visualizer",
  };
  return {
    id: makeId("lesson"),
    type: "lesson",
    title: defaultTitles[contentType] || "New Lesson",
    description: "",
    durationMinutes: 10,
    contentType,
    youtubeUrl: "",
    pdfUrl: "",
    pdfFileName: "",
    textContent: "",
    toolUrl: "",
    toolTitle: "",
  };
}

export function createDefaultQuiz(title = "Topic Practice Quiz") {
  return {
    title,
    questions: [
      {
        id: makeId("q"),
        question: "Enter your first question here",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: 0,
        explanation: "",
      },
    ],
  };
}
