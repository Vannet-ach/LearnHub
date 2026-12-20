import { useEffect, useState } from "react";
import { reviewsApi } from "../../services/api";
import type { Review } from "../../types";
import { card } from "../../styles";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    reviewsApi
      .getAll()
      .then((r) => setReviews(r.data))
      .catch(() => setError("Failed to load reviews."))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this review?")) return;
    try {
      await reviewsApi.delete(id);
      setReviews((p) => p.filter((r) => r.review_id !== id));
    } catch {
      setError("Failed to delete review.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reviews</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {reviews.length} student reviews
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div key={rev.review_id} className={`${card} p-5 flex flex-col gap-3`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    {rev.user?.name ?? `User #${rev.user_id}`}
                  </p>
                  <p className="text-xs text-gray-400">
                    Course: {rev.course?.title ?? `#${rev.course_id}`}
                  </p>
                </div>
                <span className="text-amber-500 text-sm font-medium shrink-0">
                  {"⭐".repeat(rev.rating)} ({rev.rating}/5)
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {rev.comment || "No comment provided."}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xs text-gray-400">
                  {new Date(rev.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleDelete(rev.review_id)}
                  className="text-xs text-red-500 hover:underline font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {reviews.length === 0 && (
            <div className={`col-span-2 ${card} p-12 text-center text-gray-400`}>
              No reviews yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}