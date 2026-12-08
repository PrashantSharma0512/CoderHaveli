import React, { useCallback, useEffect, useState } from 'react';
import axiosInstance from '@/components/helper/axiosInstance';
import {
  Building2,
  GraduationCap,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const initialForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  collegeMode: 'new', // 'new' | 'existing'
  collegeId: '',
  collegeName: '',
  collegeCode: '',
  city: '',
  emailDomains: '',
};

const CollegeAdminsContent = () => {
  const [collegeAdmins, setCollegeAdmins] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchCollegeAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/admin/college-admins');
      setCollegeAdmins(res.data?.data?.collegeAdmins || []);
      setColleges(res.data?.data?.colleges || []);
    } catch (err) {
      showFeedback('error', err?.response?.data?.message || 'Failed to load college admins');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollegeAdmins();
  }, [fetchCollegeAdmins]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        ...(form.password ? { password: form.password } : {}),
        ...(form.phone ? { phone: form.phone.trim() } : {}),
      };

      if (form.collegeMode === 'existing') {
        if (!form.collegeId) {
          showFeedback('error', 'Please select a college');
          setSubmitting(false);
          return;
        }
        payload.collegeId = form.collegeId;
      } else {
        if (!form.collegeName.trim() || !form.collegeCode.trim()) {
          showFeedback('error', 'College name and code are required');
          setSubmitting(false);
          return;
        }
        payload.collegeName = form.collegeName.trim();
        payload.collegeCode = form.collegeCode.trim().toUpperCase();
        payload.city = form.city.trim();
        payload.emailDomains = form.emailDomains
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean);
      }

      const res = await axiosInstance.post('/api/admin/college-admins', payload);
      showFeedback('success', res.data?.message || 'College Admin saved');
      setModalOpen(false);
      setForm(initialForm);
      fetchCollegeAdmins();
    } catch (err) {
      showFeedback('error', err?.response?.data?.message || 'Failed to create college admin');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id, name) => {
    if (!window.confirm(`Remove College Admin role from "${name}"?`)) return;
    try {
      await axiosInstance.delete(`/api/admin/college-admins/${id}`);
      showFeedback('success', 'College Admin role removed');
      fetchCollegeAdmins();
    } catch (err) {
      showFeedback('error', err?.response?.data?.message || 'Failed to remove college admin');
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-indigo-950/70 flex items-center justify-center text-amber-600 dark:text-indigo-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">College Admins</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Super Admin can create College Admins and assign them to a College workspace.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCollegeAdmins}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            onClick={() => {
              setForm(initialForm);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-sm hover:opacity-95"
          >
            <UserPlus className="w-4 h-4" />
            Create College Admin
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading college admins...
          </div>
        ) : collegeAdmins.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500 dark:text-gray-400">
            No College Admins created yet. Click &ldquo;Create College Admin&rdquo; to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-950/60 text-xs uppercase text-gray-500 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3">Admin Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">College</th>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">City</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {collegeAdmins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-3.5 font-semibold text-gray-900 dark:text-white">
                      {admin.name}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 dark:text-gray-300">{admin.email}</td>
                    <td className="px-5 py-3.5 text-gray-700 dark:text-gray-200">
                      {admin.college?.name || 'Not Linked'}
                    </td>
                    <td className="px-5 py-3.5">
                      {admin.college?.code ? (
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-indigo-950/80 dark:text-indigo-300">
                          {admin.college.code}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 dark:text-gray-400">
                      {admin.college?.city || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleRemove(admin._id, admin.name)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Remove College Admin role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-500 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Create / Assign College Admin
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="admin@college.edu"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Password (for new user)
                  </label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Phone (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="w-4 h-4 text-amber-500 dark:text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                    College Assignment
                  </span>
                </div>

                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, collegeMode: 'new' }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${
                      form.collegeMode === 'new'
                        ? 'bg-amber-50 dark:bg-indigo-950/60 border-amber-400 dark:border-indigo-500 text-amber-800 dark:text-indigo-200'
                        : 'border-gray-200 dark:border-gray-800 text-gray-500'
                    }`}
                  >
                    Create New College
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, collegeMode: 'existing' }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${
                      form.collegeMode === 'existing'
                        ? 'bg-amber-50 dark:bg-indigo-950/60 border-amber-400 dark:border-indigo-500 text-amber-800 dark:text-indigo-200'
                        : 'border-gray-200 dark:border-gray-800 text-gray-500'
                    }`}
                  >
                    Link Existing College
                  </button>
                </div>

                {form.collegeMode === 'existing' ? (
                  <select
                    value={form.collegeId}
                    onChange={(e) => setForm((p) => ({ ...p, collegeId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                  >
                    <option value="">-- Select College --</option>
                    {colleges.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="College Name *"
                        value={form.collegeName}
                        onChange={(e) => setForm((p) => ({ ...p, collegeName: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="College Code * (e.g. NIT2026)"
                        value={form.collegeCode}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, collegeCode: e.target.value.toUpperCase() }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm uppercase"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="City"
                        value={form.city}
                        onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Email domains (comma-separated)"
                        value={form.emailDomains}
                        onChange={(e) => setForm((p) => ({ ...p, emailDomains: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save College Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollegeAdminsContent;

