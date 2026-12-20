import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  enrollmentsApi,
  progressApi,
  coursesApi,
  quizAttemptsApi,
  certificatesApi,
} from "../../services/api";
import type {
  Enrollment,
  Progress,
  Course,
  QuizAttempt,
  Certificate,
} from "../../types";
import { card, badge, btnPrimary } from "../../styles";
import CertificateModal from "../../components/CertificateModal";

const GRADS = [
  "from-indigo-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-orange-500 to-rose-500",
];

type FilterTab = "ALL" | "IN_PROGRESS" | "COMPLETED";

export default function UserProgress() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [issuingId, setIssuingId] = useState<number | null>(null);
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    try {
      const [enRes, cRes, pRes, aRes, certRes] = await Promise.all([
        enrollmentsApi.getByUser(user.user_id),
        coursesApi.getAll(),
        progressApi.getByUser(user.user_id),
        quizAttemptsApi.getByUser(user.user_id),
        certificatesApi.getByUser(user.user_id),
      ]);
      setEnrollments(enRes.data);
      setCourses(cRes.data);
      setProgress(pRes.data);
      setAttempts(aRes.data);
      setCertificates(certRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const completedIds = new Set(
    progress.filter((p) => p.status === "COMPLETED").map((p) => p.lesson_id)
  );
  const certByCourse = new Map(certificates.map((c) => [c.course_id, c]));

  const courseStats = enrollments.map((en) => {
    const course =
      courses.find((c) => c.course_id === en.course_id) ?? en.course;
    const totalLessons = course?.lessons?.length ?? 0;
    const doneLessons = (course?.lessons ?? []).filter((l) =>
      completedIds.has(l.lesson_id)
    ).length;
    const pct =
      totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
    const cert = certByCourse.get(en.course_id);
    return { en, course, totalLessons, doneLessons, pct, cert };
  });

  const filteredStats = courseStats.filter((item) => {
    if (filter === "COMPLETED") return item.pct === 100;
    if (filter === "IN_PROGRESS") return item.pct < 100;
    return true;
  });

  const totalAllLessons = courseStats.reduce((sum, x) => sum + x.totalLessons, 0);
  const totalDoneLessons = courseStats.reduce((sum, x) => sum + x.doneLessons, 0);
  const overallPct =
    totalAllLessons > 0
      ? Math.round((totalDoneLessons / totalAllLessons) * 100)
      : 0;
  const completedCoursesCount = courseStats.filter((x) => x.pct === 100).length;

  const handleClaimCertificate = async (courseId: number) => {
    if (!user) return;
    setIssuingId(courseId);
    try {
      const res = await certificatesApi.issue(user.user_id, courseId);
      await load();
      setSelectedCert(res.data);
    } finally {
      setIssuingId(null);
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
      {/* Certificate Print Modal */}
      {selectedCert && (
        <CertificateModal
          studentName={user?.name ?? selectedCert.user?.name ?? "Student"}
          courseTitle={
            selectedCert.course?.title ??
            courses.find((c) => c.course_id === selectedCert.course_id)?.title ??
            `Course #${selectedCert.course_id}`
          }
          certificateCode={selectedCert.certificate_code}
          issuedAt={selectedCert.issued_at}
          onClose={() => setSelectedCert(null)}
        />
      )}

      {/* Header & Overall Progress Summary */}
      <div className="rounded-2xl bg-linear-to-r from-indigo-600 to-purple-600 p-6 text-white shadow-lg print:hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">My Progress</h1>
            <p className="text-sm text-indigo-100">
              {totalDoneLessons} / {totalAllLessons} lessons completed •{" "}
              {completedCoursesCount} / {enrollments.length} courses completed
            </p>
          </div>
          <div className="w-full md:w-72 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Overall Progress</span>
              <span>{overallPct}%</span>
            </div>
            <div className="h-3 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
        <div className="flex gap-2">
          {(
            [
              { key: "ALL", label: `All (${courseStats.length})` },
              {
                key: "IN_PROGRESS",
                label: `In Progress (${courseStats.filter((x) => x.pct < 100).length})`,
              },
              {
                key: "COMPLETED",
                label: `Completed (${completedCoursesCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filter === tab.key
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Course Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 print:hidden">
        {filteredStats.map(
          ({ en, course, totalLessons, doneLessons, pct, cert }, i) => {
            const title = course?.title ?? `Course #${en.course_id}`;
            return (
              <div
                key={en.enrollment_id}
                className={`${card} overflow-hidden flex flex-col hover:shadow-md transition-shadow`}
              >
                <div className="h-28 relative overflow-hidden">
                  {course?.image_url ? (
                    <img
                      src={course.image_url}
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
                      {doneLessons} / {totalLessons} lessons completed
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

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                    <Link
                      to={`/dashboard/courses/${en.course_id}/lessons`}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {pct === 100 ? "Review lessons →" : "Continue →"}
                    </Link>
                    {pct === 100 && !cert && (
                      <button
                        onClick={() => handleClaimCertificate(en.course_id)}
                        disabled={issuingId === en.course_id}
                        className={btnPrimary + " text-xs py-1.5 px-3"}
                      >
                        {issuingId === en.course_id
                          ? "Issuing…"
                          : "Claim certificate"}
                      </button>
                    )}
                    {cert && (
                      <button
                        onClick={() => setSelectedCert(cert)}
                        className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        📜 View certificate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          }
        )}
        {filteredStats.length === 0 && (
          <div
            className={`col-span-full ${card} p-12 text-center text-gray-400 text-sm`}
          >
            No courses in this section.
          </div>
        )}
      </div>

      {/* Quiz Attempt History */}
      <div className={`${card} overflow-hidden print:hidden`}>
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
            Quiz Attempt History ({attempts.length})
          </h2>
        </div>
        <table className="w-full text-sm border-collapse">
          <thead className="border-b border-gray-100 dark:border-gray-800">
            <tr>
              {["Lesson ID", "Score", "Questions", "Status", "Date"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {attempts.map((a) => (
              <tr
                key={a.attempt_id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition"
              >
                <td className="px-5 py-3.5 text-gray-700 dark:text-gray-300">
                  #{a.lesson_id}
                </td>
                <td className="px-5 py-3.5 font-semibold text-gray-900 dark:text-white">
                  {a.score}%
                </td>
                <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">
                  {a.total_quiz}
                </td>
                <td className="px-5 py-3.5">
                  <span className={badge(a.passed ? "green" : "red")}>
                    {a.passed ? "Passed" : "Failed"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">
                  {new Date(a.attempted_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {attempts.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-400 py-10">
                  No quiz attempts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}