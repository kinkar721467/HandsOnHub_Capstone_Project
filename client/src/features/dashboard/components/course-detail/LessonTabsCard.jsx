import { useEffect, useState } from "react";
import { submitCourseQuizApi } from "../../api/dashboard.api";
import CourseDiscussionSection from "../CourseDiscussionSection";
import { IC, P } from "./courseDetailIcons";

function loadSavedNotes(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function LessonTabsCard({
  courseSlug,
  current,
  activeQuiz,
  onQuizCompleted,
}) {
  const hasQuiz = Boolean(activeQuiz?.quiz?.questions?.length > 0);
  const [tab, setTab] = useState(current?.kind === "quiz" && hasQuiz ? "quiz" : "notes");

  const storageKey = `hoh_notes_${courseSlug}_${current?.id}`;
  const [notes, setNotes] = useState(() => loadSavedNotes(storageKey));
  const [noteInput, setNoteInput] = useState("");

  const [qIdx, setQIdx] = useState(0);
  const [qSel, setQSel] = useState(null);
  const [qChecked, setQChecked] = useState(false);
  const [qAnswers, setQAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    setNotes(loadSavedNotes(`hoh_notes_${courseSlug}_${current?.id}`));
    setNoteInput("");
    setQIdx(0);
    setQSel(null);
    setQChecked(false);
    setQAnswers([]);
    setQuizResult(null);
    setTab(current?.kind === "quiz" && hasQuiz ? "quiz" : "notes");
  }, [courseSlug, current?.id, current?.kind, hasQuiz]);

  const persistNotes = (next) => {
    setNotes(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSaveNote = () => {
    const text = noteInput.trim();
    if (!text) return;
    persistNotes([{ text, time: "just now" }, ...notes]);
    setNoteInput("");
  };

  const handleDeleteNote = (index) => {
    persistNotes(notes.filter((_, idx) => idx !== index));
  };

  const handleQuizAction = async () => {
    if (!hasQuiz) return;
    const questions = activeQuiz.quiz.questions;

    if (!qChecked) {
      if (qSel === null) return;
      const nextAns = [...qAnswers];
      nextAns[qIdx] = qSel;
      setQAnswers(nextAns);
      setQChecked(true);
      return;
    }

    if (qIdx < questions.length - 1) {
      setQIdx((i) => i + 1);
      setQSel(null);
      setQChecked(false);
      return;
    }

    setSubmittingQuiz(true);
    try {
      const finalAnswers = questions.map((_, idx) =>
        qAnswers[idx] !== undefined ? qAnswers[idx] : -1
      );
      const { data } = await submitCourseQuizApi(
        courseSlug,
        activeQuiz.folderId,
        finalAnswers
      );
      const result = data?.data || null;
      setQuizResult(result);
      if (result && onQuizCompleted) {
        onQuizCompleted(activeQuiz.folderId, result);
      }
    } catch {
      // ignore
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const effectiveTab = tab === "quiz" && !hasQuiz ? "notes" : tab;

  return (
    <section className="rounded-2xl border border-[#232329] bg-[#111114] p-6" id="ts">
      <div
        className="-mt-1.5 mb-5 flex gap-7 overflow-x-auto border-b border-[#232329]"
        role="tablist"
        aria-label="Lesson tools"
      >
        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === "notes"}
          onClick={() => setTab("notes")}
          className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 pb-3.5 text-sm font-bold transition ${
            effectiveTab === "notes"
              ? "border-[#8b7cf6] text-[#f5f5f7]"
              : "border-transparent text-[#8d8d98] hover:text-white"
          }`}
        >
          Notes
          <em className="rounded-full border border-[#232329] bg-[#17171b] px-2 text-[11px] not-italic text-[#8d8d98]">
            {notes.length}
          </em>
        </button>

        {hasQuiz && (
          <button
            type="button"
            role="tab"
            aria-selected={effectiveTab === "quiz"}
            onClick={() => setTab("quiz")}
            className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 pb-3.5 text-sm font-bold transition ${
              effectiveTab === "quiz"
                ? "border-[#8b7cf6] text-[#f5f5f7]"
                : "border-transparent text-[#8d8d98] hover:text-white"
            }`}
          >
            Practice Quiz
            <em className="rounded-full border border-[#232329] bg-[#17171b] px-2 text-[11px] not-italic text-[#8d8d98]">
              {activeQuiz.quiz.questions.length}
            </em>
          </button>
        )}

        <button
          type="button"
          role="tab"
          aria-selected={effectiveTab === "comments"}
          onClick={() => setTab("comments")}
          className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 pb-3.5 text-sm font-bold transition ${
            effectiveTab === "comments"
              ? "border-[#8b7cf6] text-[#f5f5f7]"
              : "border-transparent text-[#8d8d98] hover:text-white"
          }`}
        >
          Comments &amp; Q&amp;A
        </button>
      </div>

      {/* Personal Notes Tab */}
      {effectiveTab === "notes" && (
        <div>
          <textarea
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Write a personal note for this lesson"
            aria-label="Personal note"
            className="min-h-[90px] w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-white/25"
          />
          <div className="mt-2.5 mb-1">
            <button
              type="button"
              onClick={handleSaveNote}
              className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90"
            >
              Save note
            </button>
          </div>
          {notes.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              {notes.map((n, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-[14px] border border-[#232329] bg-[#17171b] px-4 py-3.5"
                >
                  <p className="flex-1 whitespace-pre-wrap text-sm text-[#e4e4e7]">{n.text}</p>
                  <small className="text-xs text-[#8d8d98]">{n.time}</small>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => handleDeleteNote(idx)}
                    className="text-[#8d8d98] transition hover:text-[#fb7185]"
                  >
                    <IC path={P.x} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-2xl border border-dashed border-[#232329] p-6 text-center text-sm text-[#8d8d98]">
              Your personal notes for this lesson will show up here.
            </div>
          )}
        </div>
      )}

      {/* Practice Quiz Tab */}
      {effectiveTab === "quiz" && hasQuiz && (() => {
        const questions = activeQuiz.quiz.questions;
        const q = questions[qIdx];

        if (quizResult) {
          const passed = quizResult.percentage >= 60;
          return (
            <div className="mx-auto grid max-w-[680px] gap-4">
              <div className="flex items-center gap-5">
                <div
                  className="hoh-cd-ring"
                  style={{
                    "--p": quizResult.percentage,
                    "--c": passed ? "#34d399" : "#fb7185",
                  }}
                >
                  <i>
                    {quizResult.score}/{quizResult.total}
                  </i>
                </div>
                <div>
                  <b className="text-lg font-extrabold text-white">
                    {quizResult.percentage === 100
                      ? "Perfect score"
                      : passed
                      ? "Nice work, you passed"
                      : "Keep practising"}
                  </b>
                  <div className="text-sm text-[#8d8d98]">
                    {passed
                      ? "You have a good grip on this topic."
                      : "Review the lesson, then try the quiz again."}
                  </div>
                </div>
              </div>

              <div>
                {questions.map((item, idx) => {
                  const userAns = qAnswers[idx];
                  const isRight = userAns === item.correctIndex;
                  return (
                    <div
                      key={item.id || idx}
                      className="flex items-start gap-2.5 border-t border-[#232329] py-2.5 text-sm"
                    >
                      <span className={isRight ? "text-[#34d399]" : "text-[#fb7185]"}>
                        <IC path={isRight ? P.chk : P.x} />
                      </span>
                      <div>
                        <b className="text-white">{item.question}</b>
                        <div className="text-xs text-[#8d8d98]">
                          Answer: {item.options[item.correctIndex]}
                          {item.explanation ? ` · ${item.explanation}` : ""}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setQIdx(0);
                    setQSel(null);
                    setQChecked(false);
                    setQAnswers([]);
                    setQuizResult(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#09090b] transition hover:opacity-90"
                >
                  <IC path={P.spark} />
                  Retake quiz
                </button>
              </div>
            </div>
          );
        }

        const pctBar = Math.round((qIdx / questions.length) * 100);
        return (
          <div className="mx-auto grid max-w-[680px] gap-3.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-[#17171b]">
              <div
                className="h-full bg-[#8b7cf6] transition-all duration-200"
                style={{ width: `${pctBar}%` }}
              />
            </div>
            <div className="text-xs text-[#8d8d98]">
              {activeQuiz.quiz.title || "Practice quiz"} · Question {qIdx + 1} of {questions.length}
            </div>
            <div className="text-lg font-extrabold leading-snug text-white">{q.question}</div>

            {q.options.map((opt, oIdx) => {
              const isOk = qChecked && oIdx === q.correctIndex;
              const isBad = qChecked && qSel === oIdx && oIdx !== q.correctIndex;
              const stateCls = isOk
                ? "border-[#34d399] bg-[#34d399]/10"
                : isBad
                ? "border-[#fb7185] bg-[#fb7185]/10"
                : qSel === oIdx
                ? "border-[#8b7cf6] bg-[#8b7cf6]/10"
                : "border-[#232329] bg-[#17171b] hover:border-[#8b7cf6]";

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={qChecked}
                  onClick={() => setQSel(oIdx)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm text-white transition disabled:cursor-default ${stateCls}`}
                >
                  <em className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-[#232329] text-xs font-extrabold not-italic">
                    {"ABCD"[oIdx] || oIdx + 1}
                  </em>
                  {opt}
                </button>
              );
            })}

            {qChecked && q.explanation && (
              <div className="rounded-[14px] border border-[#232329] bg-[#17171b] px-3.5 py-3 text-sm text-[#8d8d98]">
                <b className="text-white">{qSel === q.correctIndex ? "Correct. " : "Not quite. "}</b>
                {q.explanation}
              </div>
            )}

            <div className="flex items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                disabled={qIdx === 0}
                onClick={() => {
                  const prevIdx = qIdx - 1;
                  setQIdx(prevIdx);
                  setQSel(qAnswers[prevIdx] ?? null);
                  setQChecked(false);
                }}
                className="rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs font-bold text-white transition hover:border-[#8b7cf6] disabled:opacity-45"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={qSel === null || submittingQuiz}
                onClick={handleQuizAction}
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b] transition hover:opacity-90 disabled:opacity-45"
              >
                {submittingQuiz
                  ? "Saving…"
                  : !qChecked
                  ? "Check answer"
                  : qIdx === questions.length - 1
                  ? "See results"
                  : "Next question"}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Comments & Q&A Tab */}
      {effectiveTab === "comments" && (
        <CourseDiscussionSection slug={courseSlug} lessonId={current.id} />
      )}
    </section>
  );
}
