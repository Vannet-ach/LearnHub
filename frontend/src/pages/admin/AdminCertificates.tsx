import { useEffect, useState } from "react";
import { certificatesApi, usersApi, coursesApi } from "../../services/api";
import type { Certificate, User, Course } from "../../types";
import { card, inp, lbl, btnPrimary, btnGhost, badge } from "../../styles";

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ user_id: 0, course_id: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [certRes, userRes, courseRes] = await Promise.all([
        certificatesApi.getAll(),
        usersApi.getAll(),
        coursesApi.getAll(),
      ]);
      setCertificates(certRes.data);
      setUsers(userRes.data.filter((u: User) => u.role?.toLowerCase() === "user"));
      setCourses(courseRes.data);
    } catch {
      setError("Failed to load certificates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openIssue = () => {
    setForm({
      user_id: users[0]?.user_id ?? 0,
      course_id: courses[0]?.course_id ?? 0,
    });
    setShowForm(true);
  };

  const handleIssue = async () => {
    if (!form.user_id || !form.course_id) return;
    setSaving(true);
    setError("");
    try {
      await certificatesApi.issue(form.user_id, form.course_id);
      setShowForm(false);
      load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Failed to issue certificate.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this certificate?")) return;
    try {
      await certificatesApi.delete(id);
      setCertificates((p) => p.filter((c) => c.certificate_id !== id));
    } catch {
      setError("Failed to delete certificate.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certificates</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {certificates.length} certificates issued
          </p>
        </div>
        <button onClick={openIssue} className={btnPrimary + " w-full sm:w-auto"}>+ Issue certificate</button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm text-red-600 dark:text-red-400 flex justify-between">
          <span>⚠️ {error}</span>
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto">
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white">Issue Certificate</h2>
              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
              >
                ✕
              </button>
            </div>
            <div className="px-4 sm:px-6 py-5 space-y-4">
              <div>
                <label className={lbl}>Student *</label>
                <select
                  value={form.user_id}
                  onChange={(e) => setForm((f) => ({ ...f, user_id: Number(e.target.value) }))}
                  className={inp}
                >
                  <option value={0}>Select a student…</option>
                  {users.map((u) => (
                    <option key={u.user_id} value={u.user_id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={lbl}>Course *</label>
                <select
                  value={form.course_id}
                  onChange={(e) => setForm((f) => ({ ...f, course_id: Number(e.target.value) }))}
                  className={inp}
                >
                  <option value={0}>Select a course…</option>
                  {courses.map((c) => (
                    <option key={c.course_id} value={c.course_id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 px-4 sm:px-6 pb-6">
              <button onClick={() => setShowForm(false)} className={btnGhost + " flex-1"}>
                Cancel
              </button>
              <button
                onClick={handleIssue}
                disabled={saving || !form.user_id || !form.course_id}
                className={btnPrimary + " flex-1"}
              >
                {saving ? "Issuing…" : "Issue"}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="sm:hidden space-y-3">
            {certificates.map((cert) => (
              <div key={cert.certificate_id} className={`${card} p-4 space-y-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {cert.user?.name ?? `User #${cert.user_id}`}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{cert.user?.email}</p>
                  </div>
                  <span className={badge("blue") + " shrink-0"}>{cert.certificate_code}</span>
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  🎓 {cert.course?.title ?? `Course #${cert.course_id}`}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(cert.issued_at).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleDelete(cert.certificate_id)}
                    className="text-xs text-red-500 font-medium px-2 py-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {certificates.length === 0 && (
              <div className={`${card} text-center text-gray-400 py-12`}>No certificates issued yet</div>
            )}
          </div>

          <div className={`${card} hidden sm:block overflow-hidden`}>
            <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm border-collapse">
              <thead className="border-b border-gray-100 dark:border-gray-800">
                <tr>
                  {["Code", "Student", "Course", "Issued Date", "Actions"].map((h) => (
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
                {certificates.map((cert) => (
                  <tr key={cert.certificate_id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                    <td className="px-5 py-3.5">
                      <span className={badge("blue")}>{cert.certificate_code}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {cert.user?.name ?? `User #${cert.user_id}`}
                      </p>
                      <p className="text-xs text-gray-400">{cert.user?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-700 dark:text-gray-300">
                      🎓 {cert.course?.title ?? `Course #${cert.course_id}`}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">
                      {new Date(cert.issued_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleDelete(cert.certificate_id)}
                        className="text-xs text-red-500 hover:underline font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {certificates.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-400 py-12">
                      No certificates issued yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}