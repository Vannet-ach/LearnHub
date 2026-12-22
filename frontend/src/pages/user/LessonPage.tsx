import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  coursesApi,
  enrollmentsApi,
  lessonsApi,
  progressApi,
  quizAttemptsApi,
} from "../../services/api";
import type { Course, Lesson, Quiz, Progress, QuizAttempt } from "../../types";
import { card, btnPrimary, btnGhost, badge } from "../../styles";

export default function LessonPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId?: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [progressList, setProgressList] = useState<Progress[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [markingDone, setMarkingDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId || !user) return;
    setLoading(true);
    Promise.all([
      enrollmentsApi.getByUser(user.user_id),
      coursesApi.getById(Number(courseId)),
      coursesApi.getLessons(Number(courseId)),
      progressApi.getByUser(user.user_id),
    ])
      .then(([enrolledRes, cRes, lRes, pRes]) => {
        const isEnrolled = enrolledRes.data.some(
          (e) => e.course_id === Number(courseId)
        );
        if (!isEnrolled) {
          navigate("/dashboard/courses", { replace: true });
          return;
        }
        setCourse(cRes.data);
        setLessons(lRes.data);
        setProgressList(pRes.data);
        const found = lessonId
          ? lRes.data.find((l) => l.lesson_id === Number(lessonId))
          : lRes.data[0];
        setActiveLesson(found ?? null);
      })
      .catch(() => setError("Failed to load course lessons."))
      .finally(() => setLoading(false));
  }, [courseId, lessonId, user, navigate]);

  useEffect(() => {
    if (!activeLesson) {
      setQuizzes([]);
      return;
    }
    setSelectedAnswers({});
    setLastAttempt(null);
    lessonsApi
      .getQuizzes(activeLesson.lesson_id)
      .then((res) => setQuizzes(res.data))
      .catch(() => setQuizzes([]));
  }, [activeLesson?.lesson_id]);

  const completedIds = new Set(
    progressList.filter((p) => p.status === "COMPLETED").map((p) => p.lesson_id)
  );
  const isCompleted = activeLesson ? completedIds.has(activeLesson.lesson_id) : false;

  const handleMarkComplete = async () => {
    if (!user || !activeLesson || isCompleted) return;
    setMarkingDone(true);
    try {
      const res = await progressApi.create({
        user_id: user.user_id,
        lesson_id: activeLesson.lesson_id,
        status: "COMPLETED",
      });
      setProgressList((p) => [...p, res.data]);
    } catch {
      setError("Could not mark lesson complete.");
    } finally {
      setMarkingDone(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!user || !activeLesson) return;
    const answers = Object.entries(selectedAnswers).map(([quiz_id, answer_id]) => ({
      quiz_id: Number(quiz_id),
      answer_id: Number(answer_id),
    }));
    if (answers.length === 0) return;

    setSubmittingQuiz(true);
    setError("");
    try {
      const res = await quizAttemptsApi.submit({
        user_id: user.user_id,
        lesson_id: activeLesson.lesson_id,
        answers,
      });
      setLastAttempt(res.data);
    } catch {
      setError("Failed to submit quiz.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate("/dashboard/courses")}
          className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 mb-2 inline-block"
        >
          ← Back to courses
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {course?.title ?? "Course"}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main video & quiz */}
        <div className="lg:col-span-2 space-y-5">
          {activeLesson ? (
            <>
              <div className={`${card} overflow-hidden`}>
                {activeLesson.video_url ? (
                  <video
                    key={activeLesson.video_url}
                    src={activeLesson.video_url}
                    controls
                    className="w-full aspect-video bg-black"
                  />
                ) : (
                  <div className="w-full aspect-video bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-sm">
                    No video uploaded for this lesson yet.
                  </div>
                )}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Lesson {activeLesson.lesson_order}</p>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      {activeLesson.title}
                    </h2>
                  </div>
                  <button
                    onClick={handleMarkComplete}
                    disabled={isCompleted || markingDone}
                    className={
                      isCompleted
                        ? btnGhost + " text-emerald-600 dark:text-emerald-400"
                        : btnPrimary
                    }
                  >
                    {isCompleted ? "✓ Completed" : markingDone ? "Saving…" : "Mark complete"}
                  </button>
                </div>
              </div>

              {quizzes.length > 0 && (
                <div className={`${card} p-5 space-y-5`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900 dark:text-white">Lesson Quiz</h3>
                    {lastAttempt && (
                      <span className={badge(lastAttempt.passed ? "green" : "red")}>
                        Score: {lastAttempt.score}% — {lastAttempt.passed ? "Passed" : "Try again"}
                      </span>
                    )}
                  </div>

                  {quizzes.map((q, qi) => (
                    <div key={q.quiz_id} className="space-y-2">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {qi + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {(q.answers ?? []).map((a) => {
                          const selected = selectedAnswers[q.quiz_id] === a.answer_id;
                          return (
                            <button
                              key={a.answer_id}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.quiz_id]: a.answer_id,
                                }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition ${
                                selected
                                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium"
                                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                              }`}
                            >
                              {a.answer}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={handleSubmitQuiz}
                    disabled={submittingQuiz || Object.keys(selectedAnswers).length === 0}
                    className={btnPrimary}
                  >
                    {submittingQuiz ? "Submitting…" : "Submit quiz"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className={`${card} p-12 text-center text-gray-400 text-sm`}>
              No lessons in this course yet.
            </div>
          )}
        </div>

        {/* Lesson list sidebar */}
        <div className={`${card} h-fit overflow-hidden`}>
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              Course Content ({lessons.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {lessons.map((l) => {
              const active = activeLesson?.lesson_id === l.lesson_id;
              const done = completedIds.has(l.lesson_id);
              return (
                <button
                  key={l.lesson_id}
                  onClick={() => navigate(`/dashboard/courses/${courseId}/lessons/${l.lesson_id}`)}
                  className={`w-full text-left px-5 py-3.5 flex items-center gap-3 transition ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-900/30"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      done
                        ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-500"
                    }`}
                  >
                    {done ? "✓" : l.lesson_order}
                  </span>
                  <span
                    className={`text-sm truncate ${
                      active
                        ? "font-semibold text-indigo-700 dark:text-indigo-300"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {l.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}