import { useEffect, useState } from "react";
import { paymentsApi } from "../../services/api";
import type { Payment } from "../../types";
import { card, badge } from "../../styles";

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const r = await paymentsApi.getAll();
      setPayments(r.data);
    } catch {
      setError("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      await paymentsApi.update(id, { status });
      setPayments((p) => p.map((x) => (x.payment_id === id ? { ...x, status } : x)));
    } catch {
      setError("Failed to update payment status.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this payment record?")) return;
    try {
      await paymentsApi.delete(id);
      setPayments((p) => p.filter((x) => x.payment_id !== id));
    } catch {
      setError("Failed to delete payment.");
    }
  };

  const statusColor = (status: string) => {
    if (status === "COMPLETED") return "green";
    if (status === "FAILED") return "red";
    return "amber";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {payments.length} transactions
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
        <div className={`${card} overflow-hidden`}>
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-160 text-sm border-collapse">
              <thead className="border-b border-gray-100 dark:border-gray-800">
                <tr>
                  {["Student", "Course", "Amount", "Method", "Status", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {payments.map((pay) => (
                  <tr key={pay.payment_id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {pay.user?.name ?? `User #${pay.user_id}`}
                      </p>
                      <p className="text-xs text-gray-400">{pay.user?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-700 dark:text-gray-300">
                      {pay.course?.title ?? `Course #${pay.course_id}`}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-900 dark:text-gray-100">
                      {Number(pay.amount).toFixed(2)} {pay.currency}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">
                      {pay.payment_method}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={badge(statusColor(pay.status))}>{pay.status}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        {pay.status !== "COMPLETED" && (
                          <button
                            onClick={() => updateStatus(pay.payment_id, "COMPLETED")}
                            className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                          >
                            Approve
                          </button>
                        )}
                        {pay.status === "PENDING" && (
                          <button
                            onClick={() => updateStatus(pay.payment_id, "FAILED")}
                            className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-medium"
                          >
                            Fail
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(pay.payment_id)}
                          className="text-xs text-red-500 hover:underline font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-400 py-12">
                      No payments yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}