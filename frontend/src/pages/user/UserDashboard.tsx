import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  coursesApi,
  enrollmentsApi,
  progressApi,
  certificatesApi,
  quizAttemptsApi,
} from "../../services/api";
import type {
  Course,
  Enrollment,
  Progress,
  Certificate,
  QuizAttempt,
} from "../../types";
import { card, badge, btnPrimary } from "../../styles";

const GRADS = [
  "from-indigo-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-orange-500 to-rose-500",
];

export default function UserDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      coursesApi.getAll(),
      enrollmentsApi.getByUser(user.user_id),
      progressApi.getByUser(user.user_id),
      certificatesApi.getByUser(user.user_id),
      quizAttemptsApi.getByUser(user.user_id),
    ])
      .then(([cRes, eRes, pRes, certRes, aRes]) => {
        setCourses(cRes.data);
        setEnrollments(eRes.data);
        setProgress(pRes.data);
        setCertificates(certRes.data);
        setAttempts(aRes.data);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const completedIds = new Set(
    progress.filter((p) => p.status === "COMPLETED").map((p) => p.lesson_id)
  );
  const completedLessons = completedIds.size;
  const passedQuizzes = attempts.filter((a) => a.passed).length;

  const getCourseProgress = (courseId: number) => {
    const course = courses.find((c) => c.course_id === courseId);
    const total = course?.lessons?.length ?? 0;
    const done = (course?.lessons ?? []).filter((l) =>
      completedIds.has(l.lesson_id)
    ).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct, course };
  };

  const enrolledWithStats = enrollments.map((en) => ({
    enrollment: en,
    ...getCourseProgress(en.course_id),
  }));
  const activeCourse =
    enrolledWithStats.find((item) => item.pct < 100) ?? enrolledWithStats[0];

  const stats = [
    {
      label: "Enrolled Courses",
      value: enrollments.length,
      icon: "📚",
      color: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50 dark:bg-indigo-900/30",
    },
    {
      label: "Lessons Completed",
      value: completedLessons,
      icon: "✅",
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-900/30",
    },
    {
      label: "Quizzes Passed",
      value: passedQuizzes,
      icon: "📝",
      color: "text-cyan-600 dark:text-cyan-400",
      bg: "bg-cyan-50 dark:bg-cyan-900/30",
    },
    {
      label: "Certificates",
      value: certificates.length,
      icon: "📜",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-900/30",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Welcome Hero & Continue Learning */}
      <div className="rounded-2xl bg-linear-to-r from-indigo-600 via-purple-600 to-indigo-700 p-4 sm:p-6 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200">
              Student Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Welcome back, {user?.name ?? "Student"}! 👋
            </h1>
            <p className="text-sm text-indigo-100">
              {activeCourse
                ? `Continue your learning on "${activeCourse.course?.title ?? activeCourse.enrollment.course?.title}"`
                : "Start by choosing your first course today!"}
            </p>
          </div>

          {activeCourse ? (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 w-full lg:w-80 space-y-3 border border-white/20">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold truncate pr-2">
                  {activeCourse.course?.title ??
                    activeCourse.enrollment.course?.title}
                </span>
                <span className="font-bold shrink-0">{activeCourse.pct}%</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${activeCourse.pct}%` }}
                />
              </div>
              <Link
                to={`/dashboard/courses/${activeCourse.enrollment.course_id}/lessons`}
                className="block text-center bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-xs py-2 rounded-lg transition"
              >
                {activeCourse.pct === 100
                  ? "Review lessons →"
                  : "Continue learning →"}
              </Link>
            </div>
          ) : (
            <Link
              to="/dashboard/courses"
              className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-sm px-5 py-2.5 rounded-xl transition w-fit"
            >
              Browse courses →
            </Link>
          )}
        </div>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((s, i) => (
          <div
            key={i}
            className={`${card} p-5 flex items-center gap-4 hover:shadow-md transition-shadow`}
          >
            <div
              className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center text-2xl shrink-0`}
            >
              {s.icon}
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {s.label}
              </p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Enrolled Courses Grid with Progress Bars */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            My Enrolled Courses
          </h2>
          <Link
            to="/dashboard/courses"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            View all courses →
          </Link>
        </div>

        {enrolledWithStats.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {enrolledWithStats.map(
              ({ enrollment, course, total, done, pct }, i) => {
                const title =
                  course?.title ??
                  enrollment.course?.title ??
                  `Course #${enrollment.course_id}`;
                const imageUrl =
                  course?.image_url ?? enrollment.course?.image_url;

                return (
                  <div
                    key={enrollment.enrollment_id}
                    className={`${card} overflow-hidden flex flex-col hover:shadow-md transition-shadow`}
                  >
                    <div className="h-32 relative overflow-hidden">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-linear-to-br ${GRADS[i % GRADS.length]} flex items-center justify-center`}
                        >
                          <span className="text-4xl opacity-80">📘</span>
                        </div>
                      )}
                      <div className="absolute top-2.5 right-2.5">
                        <span className={badge(pct === 100 ? "green" : "blue")}>
                          {pct === 100 ? "Completed" : `${pct}%`}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">
                          {title}
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {done} / {total} lessons completed
                        </p>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct === 100 ? "bg-emerald-500" : "bg-indigo-600"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <Link
                        to={`/dashboard/courses/${enrollment.course_id}/lessons`}
                        className={btnPrimary + " text-center text-xs py-2"}
                      >
                        {pct === 100 ? "Review course →" : "Continue →"}
                      </Link>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        ) : (
          <div className={`${card} p-10 text-center space-y-3`}>
            <p className="text-3xl">🎓</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              You haven't enrolled in any courses yet.
            </p>
            <Link
              to="/dashboard/courses"
              className={btnPrimary + " inline-block text-xs"}
            >
              Browse courses
            </Link>
          </div>
        )}
      </div>

      {/* 4. Bottom Row: Recent Quizzes & Certificates */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className={`${card} overflow-hidden`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
              Recent Quiz Attempts
            </h2>
            <Link
              to="/dashboard/progress"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {attempts.slice(0, 4).map((a) => (
              <div
                key={a.attempt_id}
                className="flex items-center justify-between px-5 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    Lesson #{a.lesson_id}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(a.attempted_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {a.score}%
                  </span>
                  <span className={badge(a.passed ? "green" : "red")}>
                    {a.passed ? "Passed" : "Failed"}
                  </span>
                </div>
              </div>
            ))}
            {attempts.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-8">
                No quiz attempts yet.
              </p>
            )}
          </div>
        </div>

        <div className={`${card} overflow-hidden`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
              My Certificates
            </h2>
            <Link
              to="/dashboard/progress"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {certificates.slice(0, 4).map((cert) => (
              <div
                key={cert.certificate_id}
                className="flex items-center gap-3 px-5 py-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-lg shrink-0">
                  📜
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {cert.course?.title ?? `Course #${cert.course_id}`}
                  </p>
                  <p className="text-xs text-gray-400">
                    Issued {new Date(cert.issued_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={badge("blue")}>{cert.certificate_code}</span>
              </div>
            ))}
            {certificates.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-8">
                Complete a course to earn your first certificate.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}