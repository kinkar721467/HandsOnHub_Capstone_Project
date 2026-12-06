import { useCallback, useEffect, useState } from "react";
import {
  createLessonCommentApi,
  getLessonCommentsApi,
  likeLessonCommentApi,
  replyLessonCommentApi,
} from "../api/dashboard.api";
import { resolveMediaUrl } from "../../../shared/utils/mediaUrl";

function avatarBg(name = "") {
  const palette = ["#8b7cf6", "#38bdf8", "#34d399", "#fb7185", "#f59e0b", "#ec4899"];
  const hash = [...String(name)].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

function getInitials(name = "") {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return "just now";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export default function CourseDiscussionSection({ slug, lessonId }) {
  const [tab, setTab] = useState("discussion"); // "discussion" | "qa"
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);

  const loadComments = useCallback(async () => {
    if (!slug || !lessonId) return;
    setLoading(true);
    try {
      const { data } = await getLessonCommentsApi(slug, lessonId);
      setItems(Array.isArray(data?.data) ? data.data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [slug, lessonId]);

  useEffect(() => {
    setReplyOpenId(null);
    setReplyText("");
    loadComments();
  }, [loadComments]);

  const visibleItems = items.filter((c) => (c.tab || "discussion") === tab);
  const discussionCount = items.filter((c) => (c.tab || "discussion") === "discussion").length;
  const qaCount = items.filter((c) => c.tab === "qa").length;

  const handlePost = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !slug || !lessonId) return;
    setPosting(true);
    try {
      const { data } = await createLessonCommentApi(slug, lessonId, {
        text: trimmed,
        tab,
      });
      if (data?.data) {
        setItems((prev) => [data.data, ...prev]);
        setText("");
      }
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (commentId) => {
    try {
      const { data } = await likeLessonCommentApi(slug, commentId);
      if (data?.data) {
        setItems((prev) =>
          prev.map((c) =>
            c.id === commentId
              ? { ...c, likesCount: data.data.likesCount, likedByMe: data.data.likedByMe }
              : c
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const handleReply = async (commentId) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setReplying(true);
    try {
      const { data } = await replyLessonCommentApi(slug, commentId, trimmed);
      if (data?.data) {
        setItems((prev) => prev.map((c) => (c.id === commentId ? data.data : c)));
        setReplyText("");
        setReplyOpenId(null);
      }
    } finally {
      setReplying(false);
    }
  };

  return (
    <div id="fbs" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[17px] font-extrabold text-white">Discussion &amp; Q&amp;A</h3>
          <p className="text-xs text-[#8d8d98]">
            Ask questions or share notes with everyone in this lesson.
          </p>
        </div>

        <div className="inline-flex gap-1 rounded-xl border border-[#232329] bg-[#17171b] p-0.5">
          <button
            type="button"
            onClick={() => setTab("discussion")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tab === "discussion"
                ? "border border-[#232329] bg-[#111114] text-white"
                : "text-[#8d8d98] hover:text-white"
            }`}
          >
            Comments ({discussionCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("qa")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tab === "qa"
                ? "border border-[#232329] bg-[#111114] text-white"
                : "text-[#8d8d98] hover:text-white"
            }`}
          >
            Q&amp;A ({qaCount})
          </button>
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={handlePost} className="space-y-2.5">
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            tab === "qa"
              ? "Ask a question about this lesson…"
              : "Share a comment, formula tip, or helpful takeaway…"
          }
          className="min-h-[86px] w-full resize-y rounded-[14px] border border-[#232329] bg-[#17171b] px-3.5 py-3 text-sm text-white placeholder-[#8d8d98] outline-none focus:border-[#8b7cf6]"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={posting || !text.trim()}
            className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90 disabled:opacity-45"
          >
            {posting ? "Posting…" : tab === "qa" ? "Ask Question" : "Post Comment"}
          </button>
        </div>
      </form>

      {/* Thread list */}
      {loading ? (
        <div className="py-2 text-xs text-[#8d8d98]">Loading {tab === "qa" ? "Q&A" : "comments"}…</div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#232329] p-6 text-center text-sm text-[#8d8d98]">
          No {tab === "qa" ? "questions" : "comments"} yet. Start the conversation!
        </div>
      ) : (
        <div>
          {visibleItems.map((c) => {
            const avatar = resolveMediaUrl(c.authorAvatar);
            return (
              <div key={c.id} className="flex gap-3 border-t border-[#232329] py-4">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={c.authorName}
                    className="h-9 w-9 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-extrabold text-white"
                    style={{ background: avatarBg(c.authorName) }}
                  >
                    {getInitials(c.authorName)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div>
                    <b className="text-sm text-white">{c.authorName}</b>{" "}
                    <span className="text-xs text-[#8d8d98]">
                      @{c.authorUsername} · {formatTimeAgo(c.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 mb-2 whitespace-pre-wrap text-sm text-[#e4e4e7]">{c.text}</p>

                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleLike(c.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold transition ${
                        c.likedByMe ? "text-[#fb7185]" : "text-[#8d8d98] hover:text-white"
                      }`}
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill={c.likedByMe ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />
                      </svg>
                      {c.likesCount || 0}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReplyOpenId(replyOpenId === c.id ? null : c.id);
                        setReplyText("");
                      }}
                      className="text-xs font-bold text-[#8d8d98] transition hover:text-white"
                    >
                      Reply ({c.replies?.length || 0})
                    </button>
                  </div>

                  {Array.isArray(c.replies) && c.replies.length > 0 && (
                    <div className="mt-2.5 grid gap-2 border-l-2 border-[#232329] pl-3">
                      {c.replies.map((r) => {
                        const rAv = resolveMediaUrl(r.authorAvatar);
                        return (
                          <div key={r.id} className="flex items-start gap-2.5">
                            {rAv ? (
                              <img
                                src={rAv}
                                alt={r.authorName}
                                className="h-6 w-6 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <div
                                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold text-white"
                                style={{ background: avatarBg(r.authorName) }}
                              >
                                {getInitials(r.authorName)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs">
                                <b className="text-white">{r.authorName}</b>{" "}
                                <span className="text-[#8d8d98]">· {formatTimeAgo(r.createdAt)}</span>
                              </div>
                              <div className="whitespace-pre-wrap text-[13px] text-[#d4d4de]">
                                {r.text}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {replyOpenId === c.id && (
                    <div className="mt-2.5 flex gap-2">
                      <input
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a reply…"
                        className="flex-1 rounded-xl border border-[#232329] bg-[#17171b] px-3 py-2 text-xs text-white placeholder-[#8d8d98] outline-none focus:border-[#8b7cf6]"
                      />
                      <button
                        type="button"
                        disabled={replying || !replyText.trim()}
                        onClick={() => handleReply(c.id)}
                        className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#09090b] disabled:opacity-45"
                      >
                        {replying ? "…" : "Reply"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
