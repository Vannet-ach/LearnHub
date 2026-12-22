import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  coursesApi,
  categoriesApi,
  enrollmentsApi,
  paymentsApi,
  reviewsApi,
} from "../../services/api";
import type { Course, Category, Enrollment, Review, Payment } from "../../types";
import { card, inp, lbl, btnPrimary, btnGhost, badge } from "../../styles";

const GRADS = [
  "from-indigo-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-orange-500 to-rose-500",
  "from-pink-500 to-purple-600",
];

export default function CoursesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("ALL");
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Review modal state
  const [reviewCourse, setReviewCourse] = useState<Course | null>(null);
  const [courseReviews, setCourseReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const load = async () => {
    if (!user) return;
    try {
      const [cRes, catRes, enRes, payRes] = await Promise.all([
        coursesApi.getAll(),
        categoriesApi.getAll(),
        enrollmentsApi.getByUser(user.user_id),
        paymentsApi.getByUser(user.user_id),
      ]);
      setCourses(cRes.data);
      setCategories(catRes.data);
      setEnrollments(enRes.data);
      setPayments(payRes.data);
    } catch {
      setError("Failed to load courses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const enrolledIds = new Set(enrollments.map((e) => e.course_id));
  const pendingCourseIds = new Set(
    payments.filter((p) => p.status === "PENDING").map((p) => p.course_id)
  );

  const handleEnroll = async (course: Course) => {
    if (!user) return;
    setError("");
    setNotice("");
    setEnrollingId(course.course_id);
    const price = Number(course.price ?? 0);

    try {
      if (price > 0) {
        await paymentsApi.create({
          user_id: user.user_id,
          course_id: course.course_id,
          amount: price,
          currency: "USD",
          payment_method: "KHQR",
          status: "PENDING",
        });
        setNotice(
          `Payment request ($${price.toFixed(2)}) created for "${course.title}". Waiting for admin approval.`
        );
        await load();
      } else {
        await enrollmentsApi.enroll(user.user_id, course.course_id);
        setNotice(`Successfully enrolled in "${course.title}"!`);
        await load();
      }
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Enrollment failed.");
    } finally {
      setEnrollingId(null);
    }
  };

  const openReviews = async (course: Course) => {
    setReviewCourse(course);
    setRating(5);
    setComment("");
    try {
      const res = await reviewsApi.getByCourse(course.course_id);
      setCourseReviews(res.data);
    } catch {
      setCourseReviews([]);
    }
  };

  const handleSaveReview = async () => {
    if (!user || !reviewCourse) return;
    setSavingReview(true);
    try {
      await reviewsApi.save({
        user_id: user.user_id,
        course_id: reviewCourse.course_id,
        rating,
        comment,
      });
      const res = await reviewsApi.getByCourse(reviewCourse.course_id);
      setCourseReviews(res.data);
      setComment("");
    } catch {
      setError("Failed to submit review.");
    } finally {
      setSavingReview(false);
    }
  };

  const filtered = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      selectedCat === "ALL" || String(c.category_id ?? "") === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-linear-to-r from-indigo-600 to-purple-600 p-4 sm:p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Explore Courses</h1>
            <p className="text-sm text-indigo-100">
              {filtered.length} available course{filtered.length !== 1 ? "s" : ""} •{" "}
              {enrollments.length} enrolled
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses…"
            className="w-full md:w-72 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-white/50"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedCat("ALL")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
            selectedCat === "ALL"
              ? "bg-indigo-600 text-white"
              : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.category_id}
            onClick={() => setSelectedCat(String(cat.category_id))}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
              selectedCat === String(cat.category_id)
                ? "bg-indigo-600 text-white"
                : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400 flex justify-between">
          <span>⚠️ {error}</span>
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {notice && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400 flex justify-between">
          <span>✅ {notice}</span>
          <button onClick={() => setNotice("")}>✕</button>
        </div>
      )}

      {/* Reviews Modal */}
      {reviewCourse && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white text-sm">
                Reviews — {reviewCourse.title}
              </h2>
              <button
                onClick={() => setReviewCourse(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
              >
                ✕
              </button>
            </div>
            <div className="px-4 sm:px-6 py-5 space-y-4">
              <div className="space-y-3">
                <div>
                  <label className={lbl}>Your rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`text-2xl transition ${star <= rating ? "opacity-100" : "opacity-30"}`}
                      >
                        ⭐
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={lbl}>Comment</label>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share what you learned…"
                    className={inp + " resize-none"}
                  />
                </div>
                <button
                  onClick={handleSaveReview}
                  disabled={savingReview}
                  className={btnPrimary + " w-full"}
                >
                  {savingReview ? "Submitting…" : "Submit review"}
                </button>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
                {courseReviews.map((rev) => (
                  <div key={rev.review_id} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                        {rev.user?.name ?? `User #${rev.user_id}`}
                      </span>
                      <span className="text-xs text-amber-500">{"⭐".repeat(rev.rating)}</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {rev.comment || "No comment."}
                    </p>
                  </div>
                ))}
                {courseReviews.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-2">No reviews yet.</p>
                )}
              </div>
            </div>
            <div className="px-6 pb-5">
              <button onClick={() => setReviewCourse(null)} className={btnGhost + " w-full"}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Cards Grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((c, i) => {
            const isEnrolled = enrolledIds.has(c.course_id);
            const isPending = pendingCourseIds.has(c.course_id);
            const price = Number(c.price ?? 0);
            const catName =
              c.category?.name ??
              categories.find((x) => x.category_id === c.category_id)?.name;

            return (
              <div
                key={c.course_id}
                className={`${card} overflow-hidden flex flex-col hover:shadow-md transition-shadow group`}
              >
                <div className="h-40 relative overflow-hidden">
                  {c.image_url ? (
                    <img
                      src={c.image_url}
                      alt={c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-linear-to-br ${GRADS[i % GRADS.length]} flex items-center justify-center`}
                    >
                      <span className="text-5xl opacity-70">📘</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-sm text-white text-xs font-medium px-2 py-1 rounded-full">
                    {c.lessons?.length ?? 0} lessons
                  </div>
                  <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-900/90 text-gray-900 dark:text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
                    {price > 0 ? `$${price.toFixed(2)}` : "Free"}
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">
                      {c.title}
                    </h3>
                    {catName && <span className={badge("blue")}>{catName}</span>}
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-2 min-h-8 mb-4 flex-1">
                    {c.description || "No description."}
                  </p>
                  <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                    {isEnrolled ? (
                      <button
                        onClick={() => navigate(`/dashboard/courses/${c.course_id}/lessons`)}
                        className={btnPrimary + " flex-1 text-xs py-2"}
                      >
                        Start learning →
                      </button>
                    ) : isPending ? (
                      <button
                        disabled
                        className={btnGhost + " flex-1 text-xs py-2 opacity-75 cursor-not-allowed"}
                      >
                        ⏳ Waiting approval
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnroll(c)}
                        disabled={enrollingId === c.course_id}
                        className={btnPrimary + " flex-1 text-xs py-2"}
                      >
                        {enrollingId === c.course_id
                          ? "Processing…"
                          : price > 0
                            ? `Pay $${price.toFixed(2)}`
                            : "Enroll free"}
                      </button>
                    )}
                    <button
                      onClick={() => openReviews(c)}
                      className={btnGhost + " text-xs py-2 px-3"}
                      title="Reviews"
                    >
                      ⭐
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className={`col-span-full ${card} p-12 text-center text-gray-400 text-sm`}>
              No matching courses found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}