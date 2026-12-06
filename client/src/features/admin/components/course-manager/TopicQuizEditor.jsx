import { createDefaultQuiz, makeId } from "./courseTreeUtils";

export default function TopicQuizEditor({ folder, onUpdateQuiz }) {
  const quiz = folder.quiz || { title: `${folder.title} Quiz`, questions: [] };
  const questions = quiz.questions || [];

  const setQuestions = (nextQuestions) => {
    onUpdateQuiz({ ...quiz, questions: nextQuestions });
  };

  const handleAddQuestion = () => {
    if (!folder.quiz) {
      onUpdateQuiz(createDefaultQuiz(`${folder.title} Practice Quiz`));
      return;
    }
    setQuestions([
      ...questions,
      {
        id: makeId("q"),
        question: "",
        options: ["", "", "", ""],
        correctIndex: 0,
        explanation: "",
      },
    ]);
  };

  const handleMoveQuestion = (idx, dir) => {
    const swap = dir === "up" ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= questions.length) return;
    const next = [...questions];
    [next[idx], next[swap]] = [next[swap], next[idx]];
    setQuestions(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1d1d24] pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#34d399]">
            Topic Practice Quiz
          </span>
          <h3 className="mt-0.5 text-xl font-extrabold text-white">
            {folder.title} — Quiz Builder
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {questions.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateQuiz(null)}
              className="rounded-xl border border-[#232329] bg-[#17171b] px-3 py-1.5 text-xs font-semibold text-[#fb7185] hover:border-[#fb7185]/40"
            >
              Remove Quiz
            </button>
          )}
          <button
            type="button"
            onClick={handleAddQuestion}
            className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-[#09090b]"
          >
            + Add Question
          </button>
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-[#a1a1aa]">Quiz Title</span>
        <input
          value={quiz.title || ""}
          onChange={(e) => onUpdateQuiz({ ...quiz, title: e.target.value })}
          placeholder="e.g. Ohm's Law & KVL Practice Quiz"
          className="w-full rounded-xl border border-[#232329] bg-[#17171b] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#34d399]"
        />
      </label>

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#232329] bg-[#17171b] p-8 text-center">
          <div className="text-sm font-bold text-white">No questions yet</div>
          <p className="mt-1 text-xs text-[#8d8d98]">
            Add multiple-choice practice questions for students completing this topic.
          </p>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="mt-4 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#09090b]"
          >
            + Add First Question
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, qIdx) => (
            <div
              key={q.id || qIdx}
              className="space-y-3 rounded-2xl border border-[#232329] bg-[#17171b] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#34d399]">
                  Question {qIdx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={qIdx === 0}
                    onClick={() => handleMoveQuestion(qIdx, "up")}
                    className="rounded-md px-2 py-1 text-xs text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={qIdx === questions.length - 1}
                    onClick={() => handleMoveQuestion(qIdx, "down")}
                    className="rounded-md px-2 py-1 text-xs text-[#8d8d98] hover:bg-[#232329] hover:text-white disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions(questions.filter((_, i) => i !== qIdx))
                    }
                    className="rounded-md px-2 py-1 text-xs text-[#8d8d98] hover:bg-[#fb7185]/15 hover:text-[#fb7185]"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <input
                value={q.question}
                onChange={(e) =>
                  setQuestions(
                    questions.map((item, i) =>
                      i === qIdx ? { ...item, question: e.target.value } : item
                    )
                  )
                }
                placeholder="Enter the question prompt..."
                className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-[#34d399]"
              />

              <div className="grid gap-2.5 sm:grid-cols-2">
                {(q.options || ["", "", "", ""]).map((opt, oIdx) => {
                  const isCorrect = q.correctIndex === oIdx;
                  return (
                    <div
                      key={oIdx}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                        isCorrect
                          ? "border-[#34d399]/60 bg-[#34d399]/10"
                          : "border-[#232329] bg-[#111114]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`correct-${q.id || qIdx}`}
                        checked={isCorrect}
                        onChange={() =>
                          setQuestions(
                            questions.map((item, i) =>
                              i === qIdx ? { ...item, correctIndex: oIdx } : item
                            )
                          )
                        }
                        aria-label={`Mark option ${"ABCD"[oIdx]} as correct`}
                        className="accent-[#34d399]"
                      />
                      <span className="text-xs font-extrabold text-[#8d8d98]">
                        {"ABCD"[oIdx]}
                      </span>
                      <input
                        value={opt}
                        onChange={(e) => {
                          const nextOpts = [...(q.options || ["", "", "", ""])];
                          nextOpts[oIdx] = e.target.value;
                          setQuestions(
                            questions.map((item, i) =>
                              i === qIdx ? { ...item, options: nextOpts } : item
                            )
                          );
                        }}
                        placeholder={`Option ${"ABCD"[oIdx]}`}
                        className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <input
                value={q.explanation || ""}
                onChange={(e) =>
                  setQuestions(
                    questions.map((item, i) =>
                      i === qIdx ? { ...item, explanation: e.target.value } : item
                    )
                  )
                }
                placeholder="Optional explanation shown after checking answer..."
                className="w-full rounded-xl border border-[#232329] bg-[#111114] px-3.5 py-2 text-xs text-[#d4d4de] outline-none focus:border-[#34d399]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
