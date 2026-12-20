import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizzesApi, answersApi, lessonsApi } from "../../services/api";
import type { Quiz, Answer } from "../../types";
import { card, inp, lbl, btnPrimary, btnGhost, badge } from "../../styles";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  onSave: () => void;
  saving: boolean;
  disabled: boolean;
}

function Modal({ title, onClose, children, onSave, saving, disabled }: ModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">{children}</div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className={btnGhost + " flex-1"}>Cancel</button>
          <button onClick={onSave} disabled={saving || disabled} className={btnPrimary + " flex-1 flex items-center justify-center gap-2"}>
            {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminQuiz() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const [lessonTitle, setLessonTitle] = useState("");
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [editQuiz, setEditQuiz] = useState<Quiz | null>(null);
  const [quizQ, setQuizQ] = useState("");
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [showAnsForm, setShowAnsForm] = useState<number | null>(null);
  const [editAnswer, setEditAnswer] = useState<Answer | null>(null);
  const [ansForm, setAnsForm] = useState({ answer: "", is_correct: false });
  const [savingAns, setSavingAns] = useState(false);
  const load = async () => {
    if (!lessonId) return;
    try {
      const [q, l] = await Promise.all([
        quizzesApi.getAll(),
        lessonsApi.getById(Number(lessonId)),
      ]);
      setLessonTitle(l.data.title);
      setQuizzes(q.data.filter((item: Quiz) => item.lesson_id === Number(lessonId)));
    } catch {
      setError("Failed to load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [lessonId]);

  const handleSaveQuiz = async () => {
    if (!quizQ.trim() || !lessonId) return;
    setSavingQuiz(true);
    try {
      if (editQuiz) await quizzesApi.update(editQuiz.quiz_id, { question: quizQ });
      else await quizzesApi.create({ lesson_id: Number(lessonId), question: quizQ });
      setShowQuizForm(false); setEditQuiz(null); load();
    } catch { setError("Failed to save quiz."); }
    finally { setSavingQuiz(false); }
  };

  const handleDeleteQuiz = async (id: number) => {
    if (!confirm("Delete this question?")) return;
    try { await quizzesApi.delete(id); load(); }
    catch { setError("Failed to delete."); }
  };

  const handleSaveAns = async () => {
    if (!ansForm.answer.trim() || !showAnsForm) return;
    setSavingAns(true);
    try {
      if (editAnswer) await answersApi.update(editAnswer.answer_id, ansForm);
      else await answersApi.create({ quiz_id: showAnsForm, ...ansForm });
      setShowAnsForm(null); setEditAnswer(null); load();
    } catch { setError("Failed to save answer."); }
    finally { setSavingAns(false); }
  };

  const handleDeleteAns = async (id: number) => {
    if (!confirm("Delete this answer?")) return;
    try { await answersApi.delete(id); load(); }
    catch { setError("Failed to delete."); }
  };

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => navigate("/admin/lessons")} className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition mb-3 flex items-center gap-1">
          ← Back to lessons
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{lessonTitle}</p>
          </div>
          <button onClick={() => { setEditQuiz(null); setQuizQ(""); setShowQuizForm(true); }} className={btnPrimary}>+ Add question</button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400 flex justify-between">
          <span>⚠️ {error}</span><button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {showQuizForm && (
        <Modal title={editQuiz ? "Edit question" : "New question"} onClose={() => setShowQuizForm(false)}
          onSave={handleSaveQuiz} saving={savingQuiz} disabled={!quizQ.trim()}>
          <div>
            <label className={lbl}>Question</label>
            <textarea placeholder="e.g. What is a React Hook?" value={quizQ} onChange={e => setQuizQ(e.target.value)}
              rows={3} className={inp + " resize-none"} />
          </div>
        </Modal>
      )}

      {showAnsForm !== null && (
        <Modal title={editAnswer ? "Edit answer" : "New answer"} onClose={() => { setShowAnsForm(null); setEditAnswer(null); }}
          onSave={handleSaveAns} saving={savingAns} disabled={!ansForm.answer.trim()}>
          <div>
            <label className={lbl}>Answer text</label>
            <input type="text" placeholder="Enter answer…" value={ansForm.answer}
              onChange={e => setAnsForm(f => ({ ...f, answer: e.target.value }))} className={inp} />
          </div>
          <div>
            <label className={lbl}>Correct?</label>
            <div className="flex gap-2">
              {[true, false].map(v => (
                <button key={String(v)} type="button" onClick={() => setAnsForm(f => ({ ...f, is_correct: v }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border-2 transition ${
                    ansForm.is_correct === v
                      ? v ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400"
                          : "border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                      : "border-gray-200 dark:border-gray-700 text-gray-500"
                  }`}>
                  {v ? "✅ Correct" : "❌ Wrong"}
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : quizzes.length === 0 ? (
        <div className={`${card} p-14 text-center`}>
          <p className="text-gray-400 text-sm mb-3">No questions yet</p>
          <button onClick={() => { setEditQuiz(null); setQuizQ(""); setShowQuizForm(true); }} className={btnPrimary}>Add first question</button>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((quiz, qi) => (
            <div key={quiz.quiz_id} className={`${card} overflow-hidden`}>
              <div className="flex items-start gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">{qi + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{quiz.question}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    {(quiz.answers?.length ?? 0) === 0 && <span className={badge("red")}>⚠️ No answers</span>}
                    {(quiz.answers?.length ?? 0) > 0 && !quiz.answers?.some(a => a.is_correct) && <span className={badge("amber")}>⚠️ No correct answer</span>}
                    {quiz.answers?.some(a => a.is_correct) && <span className={badge("green")}>✓ Ready</span>}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => { setEditQuiz(quiz); setQuizQ(quiz.question); setShowQuizForm(true); }} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">Edit</button>
                  <button onClick={() => handleDeleteQuiz(quiz.quiz_id)} className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                </div>
              </div>

              <div className="px-5 py-3">
                <div className="space-y-2 mb-3">
                  {(quiz.answers ?? []).map(ans => (
                    <div key={ans.answer_id} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border ${
                      ans.is_correct ? "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800" : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"}`}>
                      <span className="text-sm shrink-0">{ans.is_correct ? "✅" : "⭕"}</span>
                      <span className={`flex-1 text-sm ${ans.is_correct ? "font-medium text-emerald-700 dark:text-emerald-400" : "text-gray-600 dark:text-gray-400"}`}>{ans.answer}</span>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditAnswer(ans); setAnsForm({ answer: ans.answer, is_correct: ans.is_correct }); setShowAnsForm(ans.quiz_id); }} className="text-xs text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition">Edit</button>
                        <button onClick={() => handleDeleteAns(ans.answer_id)} className="text-xs text-gray-400 hover:text-red-500 transition">✕</button>
                      </div>
                    </div>
                  ))}
                  {(quiz.answers?.length ?? 0) === 0 && <p className="text-xs text-gray-400 py-1">No answers yet.</p>}
                </div>
                <button onClick={() => { setEditAnswer(null); setAnsForm({ answer: "", is_correct: false }); setShowAnsForm(quiz.quiz_id); }}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center gap-1">
                  + Add answer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
