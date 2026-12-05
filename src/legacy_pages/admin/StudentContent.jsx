// components/admin/StudentsContent.js
import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import axiosInstance from '../../components/helper/axiosInstance';
import AdminPagination from './AdminPagination';
import toast from '@/components/common/CoderHaveliToast';

const StudentsContent = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search.trim()) params.set('search', search.trim());

      const res = await axiosInstance.get(`/api/admin/users?${params.toString()}`);
      if (res.data?.success) {
        const list = res.data.data || [];
        setStudents(list);
        setTotal(res.data.pagination?.total ?? list.length);
        setTotalPages(res.data.pagination?.pages ?? 1);
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchStudents, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
          Registered <span className="text-amber-600 dark:text-amber-400">Students</span>
        </h1>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                <th className="px-4 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Email</th>
                <th className="px-4 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Reg Date</th>
                <th className="px-4 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Submissions</th>
                <th className="px-4 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Solved</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    Loading students...
                  </td>
                </tr>
              ) : students.length > 0 ? (
                students.map(student => (
                  <StudentRow key={student._id} student={student} />
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        page={page}
        totalPages={totalPages}
        totalItems={total}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        itemLabel="students"
      />
    </div>
  );
};

const StudentRow = ({ student }) => (
  <tr className="hover:bg-gray-50 dark:hover:bg-gray-700">
    <td className="px-4 py-2 md:px-6 md:py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
      <span className="truncate max-w-[100px] md:max-w-none inline-block">
        {student.name}
      </span>
    </td>
    <td className="px-4 py-2 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
      <span className="truncate max-w-[120px] md:max-w-none inline-block">
        {student.email}
      </span>
    </td>
    <td className="px-4 py-2 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
      {new Date(student.createdAt).toLocaleDateString()}
    </td>
    <td className="px-4 py-2 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
      {student.totalSubmissions}
    </td>
    <td className="px-4 py-2 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
      {student.totalQuestionsAttempted}
    </td>
  </tr>
);

export default StudentsContent;