'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import axiosInstance from '@/components/helper/axiosInstance';
import {
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Edit3,
  Eye,
  Flag,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';

interface CollegeInfo {
  _id?: string;
  name: string;
  code: string;
  city?: string;
  emailDomains?: string[];
}

interface OverviewStats {
  totalContests?: number;
  liveContests?: number;
  upcomingContests?: number;
  endedContests?: number;
  totalParticipants?: number;
  totalSubmissions?: number;
  acceptedSubmissions?: number;
  flaggedSubmissions?: number;
  avgAccuracy?: number;
}

interface TopStudent {
  _id?: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    rollNumber?: string;
    department?: string;
  };
  name?: string;
  email?: string;
  rollNumber?: string;
  department?: string;
  totalScore?: number;
  totalSolved?: number;
  contestsCount?: number;
  contestsParticipated?: number;
}

interface ContestItem {
  _id: string;
  title: string;
  description?: string;
  difficulty?: string;
  status?: string;
  contestType?: string;
  startTime: string;
  endTime: string;
  accessCode?: string;
  allowedEmailDomains?: string[];
  maxParticipants?: number;
  registeredCount?: number;
  problems?: Array<{ _id: string; title?: string; difficulty?: string } | string>;
}

interface ContestReport {
  contest: ContestItem;
  kpis: {
    registeredCount?: number;
    activeParticipants?: number;
    totalSubmissions?: number;
    acceptedSubmissions?: number;
    acceptanceRate?: number;
    avgScore?: number;
    highestScore?: number;
    flaggedCount?: number;
    disqualifiedCount?: number;
  };
  problemStats: Array<{
    problemId: string;
    title: string;
    difficulty?: string;
    attempts: number;
    accepted: number;
    solveRate: number;
  }>;
  languageBreakdown: Array<{
    language: string;
    count: number;
    accepted?: number;
  }>;
  leaderboard: Array<{
    _id?: string;
    rank?: number;
    user?: {
      _id?: string;
      name?: string;
      email?: string;
      rollNumber?: string;
      department?: string;
    };
    totalScore: number;
    problemsSolved?: number;
    totalPenalty?: number;
    manualAdjustment?: number;
    isDisqualified?: boolean;
    disqualificationReason?: string;
  }>;
  topStudents?: TopStudent[];
}

interface SubmissionItem {
  _id: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    rollNumber?: string;
    department?: string;
  };
  problem?: {
    _id?: string;
    title?: string;
    difficulty?: string;
  };
  language: string;
  verdict: string;
  score?: number;
  manualScore?: number | null;
  executionTime?: number;
  memoryUsed?: number;
  sourceCode: string;
  isCheatingFlagged?: boolean;
  isDisqualified?: boolean;
  gradingNote?: string;
  tabSwitchCount?: number;
  pasteCount?: number;
  createdAt: string;
}

type ActiveTab = 'overview' | 'contests' | 'report' | 'submissions' | 'teachers';

interface TeacherItem {
  _id: string;
  name: string;
  email: string;
  username?: string;
  phone?: number;
  department?: string;
  createdAt?: string;
}

const initialContestForm = {
  title: '',
  description: '',
  difficulty: 'medium',
  startTime: '',
  endTime: '',
  accessCode: '',
  allowedEmailDomains: '',
  maxParticipants: '250',
  problemIds: '',
};

function formatDateTimeLocal(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getStudentName(s: TopStudent) {
  return s.user?.name || s.name || 'Student';
}
function getStudentEmail(s: TopStudent) {
  return s.user?.email || s.email || '';
}
function getStudentRoll(s: TopStudent) {
  return s.user?.rollNumber || s.rollNumber || '—';
}
function getStudentDept(s: TopStudent) {
  return s.user?.department || s.department || '—';
}

export default function CollegeAdminClient() {
  const role = useSelector((state: { login?: { role?: string } }) => state.login?.role);
  const isTeacher = role === 'teacher';
  const canManage = role === 'college_admin' || role === 'admin';

  const [loading, setLoading] = useState(true);
  const [needsCollegeSetup, setNeedsCollegeSetup] = useState(false);
  const [college, setCollege] = useState<CollegeInfo | null>(null);
  const [participantLimit, setParticipantLimit] = useState<number>(250);
  const [stats, setStats] = useState<OverviewStats>({});
  const [topStudents, setTopStudents] = useState<TopStudent[]>([]);
  const [contests, setContests] = useState<ContestItem[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const [selectedContestId, setSelectedContestId] = useState<string>('');
  const [report, setReport] = useState<ContestReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [verdictFilter, setVerdictFilter] = useState<string>('');
  const [flaggedOnly, setFlaggedOnly] = useState<boolean>(false);
  const [submissionSearch, setSubmissionSearch] = useState<string>('');

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // College Setup Form
  const [setupForm, setSetupForm] = useState({
    name: '',
    code: '',
    city: '',
    emailDomains: '',
  });
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  // Contest Modal
  const [contestModalOpen, setContestModalOpen] = useState(false);
  const [editingContestId, setEditingContestId] = useState<string | null>(null);
  const [contestForm, setContestForm] = useState(initialContestForm);
  const [contestSubmitting, setContestSubmitting] = useState(false);

  // Code Viewer & Manual Grading Drawer
  const [activeSubmission, setActiveSubmission] = useState<SubmissionItem | null>(null);
  const [gradeForm, setGradeForm] = useState({
    manualScore: '',
    isCheatingFlagged: false,
    isDisqualified: false,
    gradingNote: '',
  });
  const [gradeSubmitting, setGradeSubmitting] = useState(false);

  // Teachers Management (College Admin / Super Admin only)
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [teacherSubmitting, setTeacherSubmitting] = useState(false);
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    phone: '',
  });

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const fetchOverviewAndContests = useCallback(async () => {
    setLoading(true);
    try {
      const overviewRes = await axiosInstance.get('/api/college-admin/overview');
      const payload = overviewRes.data;
      if (payload?.needsCollegeSetup) {
        setNeedsCollegeSetup(true);
        setCollege(null);
        setLoading(false);
        return;
      }

      setNeedsCollegeSetup(false);
      setCollege(payload?.data?.college || null);
      setParticipantLimit(payload?.data?.participantLimit ?? 250);
      setStats(payload?.data?.stats || {});
      setTopStudents(payload?.data?.topStudents || []);

      const contestsRes = await axiosInstance.get('/api/college-admin/contests');
      const contestList: ContestItem[] = contestsRes.data?.data || [];
      setContests(contestList);
      if (contestList.length > 0 && !selectedContestId) {
        setSelectedContestId(contestList[0]._id);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to load college portal data';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  }, [selectedContestId, showToast]);

  useEffect(() => {
    fetchOverviewAndContests();
  }, [fetchOverviewAndContests]);

  const fetchContestReport = useCallback(
    async (contestId: string) => {
      if (!contestId) return;
      setReportLoading(true);
      try {
        const res = await axiosInstance.get(`/api/college-admin/contests/${contestId}/report`);
        setReport(res.data?.data || null);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to load contest report';
        showToast('error', msg);
      } finally {
        setReportLoading(false);
      }
    },
    [showToast]
  );

  const fetchContestSubmissions = useCallback(
    async (contestId: string, verdict: string, onlyFlagged: boolean) => {
      if (!contestId) return;
      setSubmissionsLoading(true);
      try {
        const params = new URLSearchParams();
        if (verdict) params.set('verdict', verdict);
        if (onlyFlagged) params.set('flaggedOnly', 'true');
        const res = await axiosInstance.get(
          `/api/college-admin/contests/${contestId}/submissions?${params.toString()}`
        );
        setSubmissions(res.data?.data || []);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Failed to load submissions';
        showToast('error', msg);
    } finally {
      setSubmissionsLoading(false);
    }
  },
  [showToast]
  );

  const fetchTeachers = useCallback(async () => {
    if (!canManage) return;
    setTeachersLoading(true);
    try {
      const res = await axiosInstance.get('/api/college-admin/teachers');
      setTeachers(res.data?.data || []);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to load teachers';
      showToast('error', msg);
    } finally {
      setTeachersLoading(false);
    }
  }, [canManage, showToast]);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherSubmitting(true);
    try {
      const payload = {
        name: teacherForm.name.trim(),
        email: teacherForm.email.trim(),
        ...(teacherForm.password ? { password: teacherForm.password } : {}),
        ...(teacherForm.department ? { department: teacherForm.department.trim() } : {}),
        ...(teacherForm.phone ? { phone: teacherForm.phone.trim() } : {}),
      };
      const res = await axiosInstance.post('/api/college-admin/teachers', payload);
      showToast('success', res.data?.message || 'Teacher added successfully');
      setTeacherModalOpen(false);
      setTeacherForm({ name: '', email: '', password: '', department: '', phone: '' });
      fetchTeachers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to add teacher';
      showToast('error', msg);
    } finally {
      setTeacherSubmitting(false);
    }
  };

  const handleRemoveTeacher = async (teacherId: string, name: string) => {
    if (!window.confirm(`Remove teacher access for "${name}"?`)) return;
    try {
      await axiosInstance.delete(`/api/college-admin/teachers/${teacherId}`);
      showToast('success', 'Teacher removed');
      fetchTeachers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to remove teacher';
      showToast('error', msg);
    }
  };

  useEffect(() => {
    if (activeTab === 'report' && selectedContestId) {
      fetchContestReport(selectedContestId);
    } else if (activeTab === 'submissions' && selectedContestId) {
      fetchContestSubmissions(selectedContestId, verdictFilter, flaggedOnly);
    } else if (activeTab === 'teachers' && canManage) {
      fetchTeachers();
    }
  }, [
    activeTab,
    selectedContestId,
    verdictFilter,
    flaggedOnly,
    canManage,
    fetchContestReport,
    fetchContestSubmissions,
    fetchTeachers,
  ]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupForm.name.trim() || !setupForm.code.trim()) {
      showToast('error', 'College Name and College Code are required');
      return;
    }
    setSetupSubmitting(true);
    try {
      const emailDomains = setupForm.emailDomains
        .split(',')
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean);
      await axiosInstance.post('/api/college-admin/setup', {
        name: setupForm.name.trim(),
        code: setupForm.code.trim().toUpperCase(),
        city: setupForm.city.trim(),
        emailDomains,
      });
      showToast('success', 'College workspace created successfully!');
      await fetchOverviewAndContests();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to set up college workspace';
      showToast('error', msg);
    } finally {
      setSetupSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setEditingContestId(null);
    const now = new Date();
    const start = new Date(now.getTime() + 60 * 60 * 1000);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    setContestForm({
      ...initialContestForm,
      startTime: formatDateTimeLocal(start.toISOString()),
      endTime: formatDateTimeLocal(end.toISOString()),
      allowedEmailDomains: college?.emailDomains?.join(', ') || '',
      maxParticipants: String(participantLimit || 250),
    });
    setContestModalOpen(true);
  };

  const openEditModal = (c: ContestItem) => {
    setEditingContestId(c._id);
    const problemIds = (c.problems || [])
      .map((p) => (typeof p === 'string' ? p : p._id))
      .join(', ');
    setContestForm({
      title: c.title || '',
      description: c.description || '',
      difficulty: c.difficulty || 'medium',
      startTime: formatDateTimeLocal(c.startTime),
      endTime: formatDateTimeLocal(c.endTime),
      accessCode: c.accessCode || '',
      allowedEmailDomains: (c.allowedEmailDomains || []).join(', '),
      maxParticipants: String(c.maxParticipants || participantLimit || 250),
      problemIds,
    });
    setContestModalOpen(true);
  };

  const handleContestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestForm.title.trim() || !contestForm.startTime || !contestForm.endTime) {
      showToast('error', 'Title, Start Time, and End Time are required');
      return;
    }
    setContestSubmitting(true);
    try {
      const payload = {
        title: contestForm.title.trim(),
        description: contestForm.description.trim(),
        difficulty: contestForm.difficulty,
        startTime: new Date(contestForm.startTime).toISOString(),
        endTime: new Date(contestForm.endTime).toISOString(),
        accessCode: contestForm.accessCode.trim(),
        allowedEmailDomains: contestForm.allowedEmailDomains
          .split(',')
          .map((d) => d.trim().toLowerCase())
          .filter(Boolean),
        maxParticipants: Number(contestForm.maxParticipants) || participantLimit || 250,
        problems: contestForm.problemIds
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      };

      if (editingContestId) {
        await axiosInstance.put(`/api/college-admin/contests/${editingContestId}`, payload);
        showToast('success', 'Contest updated successfully');
      } else {
        const res = await axiosInstance.post('/api/college-admin/contests', payload);
        const createdId = res.data?.data?._id;
        if (createdId) setSelectedContestId(createdId);
        showToast('success', 'College contest created successfully');
      }
      setContestModalOpen(false);
      await fetchOverviewAndContests();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save contest';
      showToast('error', msg);
    } finally {
      setContestSubmitting(false);
    }
  };

  const handleDeleteContest = async (contestId: string, title: string) => {
    if (!window.confirm(`Delete contest "${title}"? This action cannot be undone.`)) return;
    try {
      await axiosInstance.delete(`/api/college-admin/contests/${contestId}`);
      showToast('success', 'Contest deleted');
      if (selectedContestId === contestId) {
        setSelectedContestId('');
        setReport(null);
      }
      await fetchOverviewAndContests();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to delete contest';
      showToast('error', msg);
    }
  };

  const openGradeDrawer = (sub: SubmissionItem) => {
    setActiveSubmission(sub);
    setGradeForm({
      manualScore: sub.manualScore !== null && sub.manualScore !== undefined ? String(sub.manualScore) : '',
      isCheatingFlagged: Boolean(sub.isCheatingFlagged),
      isDisqualified: Boolean(sub.isDisqualified),
      gradingNote: sub.gradingNote || '',
    });
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmission) return;
    setGradeSubmitting(true);
    try {
      const payload = {
        manualScore: gradeForm.manualScore === '' ? null : Number(gradeForm.manualScore),
        isCheatingFlagged: gradeForm.isCheatingFlagged,
        isDisqualified: gradeForm.isDisqualified,
        gradingNote: gradeForm.gradingNote.trim(),
      };
      await axiosInstance.patch(
        `/api/college-admin/submissions/${activeSubmission._id}/grade`,
        payload
      );
      showToast('success', 'Submission grading & anti-cheat status updated');
      setActiveSubmission(null);
      if (selectedContestId) {
        await fetchContestSubmissions(selectedContestId, verdictFilter, flaggedOnly);
        if (report?.contest?._id === selectedContestId) {
          await fetchContestReport(selectedContestId);
        }
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update grading';
      showToast('error', msg);
    } finally {
      setGradeSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    if (!report?.leaderboard?.length) {
      showToast('error', 'No leaderboard data to export');
      return;
    }
    const headers = [
      'Rank',
      'Name',
      'Email',
      'Roll Number',
      'Department',
      'Total Score',
      'Problems Solved',
      'Penalty',
      'Disqualified',
      'Reason',
    ];
    const rows = report.leaderboard.map((row, idx) => [
      String(row.rank ?? idx + 1),
      `"${(row.user?.name || '').replace(/"/g, '""')}"`,
      `"${(row.user?.email || '').replace(/"/g, '""')}"`,
      `"${(row.user?.rollNumber || '').replace(/"/g, '""')}"`,
      `"${(row.user?.department || '').replace(/"/g, '""')}"`,
      String(row.totalScore ?? 0),
      String(row.problemsSolved ?? 0),
      String(row.totalPenalty ?? 0),
      row.isDisqualified ? 'YES' : 'NO',
      `"${(row.disqualificationReason || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(report.contest?.title || 'contest').replace(/\s+/g, '_')}_leaderboard.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSubmissions = useMemo(() => {
    if (!submissionSearch.trim()) return submissions;
    const q = submissionSearch.toLowerCase();
    return submissions.filter(
      (s) =>
        (s.user?.name || '').toLowerCase().includes(q) ||
        (s.user?.email || '').toLowerCase().includes(q) ||
        (s.user?.rollNumber || '').toLowerCase().includes(q) ||
        (s.problem?.title || '').toLowerCase().includes(q)
    );
  }, [submissions, submissionSearch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-10 w-10 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading College Contest Portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/90 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-amber-200/80 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="p-2 rounded-lg text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-amber-50 dark:hover:bg-gray-800 transition-colors"
              title="Back to CoderHaveli"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-violet-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold truncate">
                  {college ? college.name : 'College Contest Portal'}
                </h1>
                {college?.code && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-indigo-950/80 dark:text-indigo-300 border border-amber-300/70 dark:border-indigo-700/60">
                    {college.code}
                  </span>
                )}
                {isTeacher && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    Teacher (Evaluate &amp; Report)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Tenant-Isolated Campus Contest &amp; Anti-Cheat Grading Workspace
              </p>
            </div>
          </div>

          {!needsCollegeSetup && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={fetchOverviewAndContests}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              {canManage && (
                <button
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md hover:opacity-95 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                  <span>Host Contest</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* College Onboarding Setup */}
        {needsCollegeSetup ? (
          <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-indigo-950/70 flex items-center justify-center text-amber-600 dark:text-indigo-400">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Set Up Your College Workspace</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Your contests, student leaderboards, and submissions will be isolated to this college.
                </p>
              </div>
            </div>

            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  College / University Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Institute of Technology"
                  value={setupForm.name}
                  onChange={(e) => setSetupForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Short College Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NIT2026"
                    value={setupForm.code}
                    onChange={(e) => setSetupForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jaipur"
                    value={setupForm.city}
                    onChange={(e) => setSetupForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Official Student Email Domains (Optional, comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. nit.ac.in, students.nit.ac.in"
                  value={setupForm.emailDomains}
                  onChange={(e) => setSetupForm((p) => ({ ...p, emailDomains: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 text-sm"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  If set, you can lock contests so only students with these email domains can register.
                </p>
              </div>

              <button
                type="submit"
                disabled={setupSubmitting}
                className="w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md hover:opacity-95 disabled:opacity-60 transition-opacity"
              >
                {setupSubmitting ? 'Creating Workspace...' : 'Create College Workspace'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs + Contest Selector */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-xs">
                {[
                  { id: 'overview' as ActiveTab, label: 'Overview & Top Students', icon: LayoutDashboard },
                  { id: 'contests' as ActiveTab, label: `Hosted Contests (${contests.length})`, icon: Trophy },
                  { id: 'report' as ActiveTab, label: 'KPIs & Leaderboard', icon: BarChart3 },
                  { id: 'submissions' as ActiveTab, label: 'Code Review & Grading', icon: Code2 },
                  ...(canManage
                    ? [{ id: 'teachers' as ActiveTab, label: 'Teachers', icon: Users }]
                    : []),
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-amber-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {(activeTab === 'report' || activeTab === 'submissions') && contests.length > 0 && (
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Contest:
                  </label>
                  <select
                    value={selectedContestId}
                    onChange={(e) => setSelectedContestId(e.target.value)}
                    className="px-3.5 py-2 rounded-xl text-sm font-medium bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500"
                  >
                    {contests.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title} ({c.status || 'upcoming'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* TAB 1: OVERVIEW & TOP COLLEGE STUDENTS */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Hosted Contests
                      </span>
                      <Trophy className="w-4 h-4 text-amber-500 dark:text-indigo-400" />
                    </div>
                    <p className="text-2xl font-bold">{stats.totalContests ?? contests.length}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {stats.liveContests ?? 0} live · {stats.upcomingContests ?? 0} upcoming
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Student Participants
                      </span>
                      <Users className="w-4 h-4 text-amber-500 dark:text-indigo-400" />
                    </div>
                    <p className="text-2xl font-bold">{stats.totalParticipants ?? 0}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Plan Limit: {participantLimit === Infinity ? 'Unlimited' : participantLimit} / contest
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Submissions &amp; Accuracy
                      </span>
                      <Code2 className="w-4 h-4 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-bold">{stats.totalSubmissions ?? 0}</p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                      {stats.acceptedSubmissions ?? 0} accepted ({stats.avgAccuracy ?? 0}% rate)
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Anti-Cheat Flags
                      </span>
                      <Flag className="w-4 h-4 text-rose-500" />
                    </div>
                    <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                      {stats.flaggedSubmissions ?? 0}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Review in Code Review &amp; Grading
                    </p>
                  </div>
                </div>

                {/* Top College Students Table */}
                <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Award className="w-5 h-5 text-amber-500 dark:text-indigo-400" />
                      <div>
                        <h2 className="text-base font-bold">Top College Students</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Cumulative rankings across all {college?.name || 'college'} contests
                        </p>
                      </div>
                    </div>
                  </div>

                  {topStudents.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No student leaderboard data yet. Host a contest and invite students to see top performers here.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-gray-950/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-6 py-3">Rank</th>
                            <th className="px-6 py-3">Student</th>
                            <th className="px-6 py-3">Roll No</th>
                            <th className="px-6 py-3">Department</th>
                            <th className="px-6 py-3 text-right">Solved</th>
                            <th className="px-6 py-3 text-right">Total Score</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                          {topStudents.map((student, idx) => (
                            <tr
                              key={student._id || student.user?._id || idx}
                              className="hover:bg-amber-50/40 dark:hover:bg-gray-800/40 transition-colors"
                            >
                              <td className="px-6 py-3.5 font-bold">
                                {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                              </td>
                              <td className="px-6 py-3.5">
                                <p className="font-semibold">{getStudentName(student)}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {getStudentEmail(student)}
                                </p>
                              </td>
                              <td className="px-6 py-3.5 font-mono text-xs">{getStudentRoll(student)}</td>
                              <td className="px-6 py-3.5">{getStudentDept(student)}</td>
                              <td className="px-6 py-3.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                {student.totalSolved ?? 0}
                              </td>
                              <td className="px-6 py-3.5 text-right font-bold text-amber-600 dark:text-indigo-400">
                                {student.totalScore ?? 0}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: HOSTED CONTESTS */}
            {activeTab === 'contests' && (
              <div className="space-y-4">
                {contests.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-12 text-center">
                    <Trophy className="w-10 h-10 mx-auto mb-3 text-amber-500 dark:text-indigo-400" />
                    <h3 className="text-lg font-bold mb-1">No College Contests Yet</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                      Create your first campus coding contest with invite code or email domain lock.
                    </p>
                    {canManage && (
                      <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                        Host First Contest
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {contests.map((c) => (
                      <div
                        key={c._id}
                        className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5 shadow-xs flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="text-base font-bold leading-snug">{c.title}</h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize shrink-0 ${
                                c.status === 'live'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  : c.status === 'ended'
                                  ? 'bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-slate-400'
                                  : 'bg-amber-100 text-amber-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                              }`}
                            >
                              {c.status || 'upcoming'}
                            </span>
                          </div>
                          {c.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                              {c.description}
                            </p>
                          )}

                          <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-gray-950/60 rounded-xl p-3">
                            <div>
                              <span className="text-slate-400 block">Starts</span>
                              <span className="font-medium">{new Date(c.startTime).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block">Ends</span>
                              <span className="font-medium">{new Date(c.endTime).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-indigo-400" />
                              <span>Code: </span>
                              <code className="font-bold">{c.accessCode || 'Open'}</code>
                              {c.accessCode && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(c.accessCode || '');
                                    showToast('success', 'Invite code copied');
                                  }}
                                  className="text-slate-400 hover:text-amber-600 dark:hover:text-indigo-400"
                                  title="Copy invite code"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <div>
                              <span>Cap: </span>
                              <span className="font-semibold">
                                {c.registeredCount ?? 0} / {c.maxParticipants ?? participantLimit}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-gray-800">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedContestId(c._id);
                                setActiveTab('report');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-indigo-950/60 text-amber-700 dark:text-indigo-300 hover:bg-amber-100 dark:hover:bg-indigo-900/60 transition-colors"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                              Report
                            </button>
                            <button
                              onClick={() => {
                                setSelectedContestId(c._id);
                                setActiveTab('submissions');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
                            >
                              <Code2 className="w-3.5 h-3.5" />
                              Submissions
                            </button>
                          </div>

                          {canManage && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => openEditModal(c)}
                                className="p-2 rounded-lg text-slate-500 hover:text-amber-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-gray-800"
                                title="Edit contest"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteContest(c._id, c.title)}
                                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                title="Delete contest"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: CONTEST KPIs & LEADERBOARD */}
            {activeTab === 'report' && (
              <div className="space-y-6">
                {!selectedContestId ? (
                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-10 text-center text-sm text-slate-500">
                    Select or create a contest to view its KPIs and leaderboard.
                  </div>
                ) : reportLoading ? (
                  <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-12 flex justify-center">
                    <div className="animate-spin h-8 w-8 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
                  </div>
                ) : report ? (
                  <>
                    {/* Report KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-4">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Registered / Active</span>
                        <p className="text-xl font-bold mt-1">
                          {report.kpis.registeredCount ?? 0} / {report.kpis.activeParticipants ?? 0}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-4">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Acceptance Rate</span>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                          {report.kpis.acceptanceRate ?? 0}%
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-4">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Avg / Top Score</span>
                        <p className="text-xl font-bold mt-1">
                          {report.kpis.avgScore ?? 0} / {report.kpis.highestScore ?? 0}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-4">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Flagged / Disqualified</span>
                        <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                          {report.kpis.flaggedCount ?? 0} / {report.kpis.disqualifiedCount ?? 0}
                        </p>
                      </div>
                    </div>

                    {/* Problem Solve Rates & Language Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5">
                        <h3 className="text-sm font-bold mb-4">Problem-Wise Solve Rate</h3>
                        {report.problemStats.length === 0 ? (
                          <p className="text-xs text-slate-500">No problem submission stats yet.</p>
                        ) : (
                          <div className="space-y-3">
                            {report.problemStats.map((ps) => (
                              <div key={ps.problemId} className="space-y-1">
                                <div className="flex justify-between text-xs font-medium">
                                  <span className="truncate">{ps.title}</span>
                                  <span>
                                    {ps.accepted}/{ps.attempts} ({ps.solveRate}%)
                                  </span>
                                </div>
                                <div className="h-2 rounded-full bg-slate-100 dark:bg-gray-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-500 dark:to-violet-500"
                                    style={{ width: `${Math.min(100, ps.solveRate)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-5">
                        <h3 className="text-sm font-bold mb-4">Language Breakdown</h3>
                        {report.languageBreakdown.length === 0 ? (
                          <p className="text-xs text-slate-500">No submissions recorded yet.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2.5">
                            {report.languageBreakdown.map((lb) => (
                              <div
                                key={lb.language}
                                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950/70 border border-slate-200 dark:border-gray-800"
                              >
                                <p className="text-xs font-bold uppercase text-amber-600 dark:text-indigo-400">
                                  {lb.language}
                                </p>
                                <p className="text-sm font-bold mt-0.5">{lb.count} submissions</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contest Leaderboard */}
                    <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 overflow-hidden">
                      <div className="px-6 py-4 border-b border-slate-100 dark:border-gray-800 flex items-center justify-between gap-3">
                        <h3 className="text-base font-bold">Contest Leaderboard</h3>
                        <button
                          onClick={handleExportCsv}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-indigo-950/60 text-amber-700 dark:text-indigo-300 hover:bg-amber-100 dark:hover:bg-indigo-900/60 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Export CSV
                        </button>
                      </div>

                      {report.leaderboard.length === 0 ? (
                        <div className="p-8 text-center text-sm text-slate-500">
                          No participants on the leaderboard yet.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-gray-950/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                              <tr>
                                <th className="px-5 py-3">Rank</th>
                                <th className="px-5 py-3">Student</th>
                                <th className="px-5 py-3">Roll / Dept</th>
                                <th className="px-5 py-3 text-right">Solved</th>
                                <th className="px-5 py-3 text-right">Score</th>
                                <th className="px-5 py-3 text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                              {report.leaderboard.map((row, idx) => (
                                <tr
                                  key={row._id || row.user?._id || idx}
                                  className={
                                    row.isDisqualified
                                      ? 'bg-rose-50/50 dark:bg-rose-950/20'
                                      : 'hover:bg-amber-50/40 dark:hover:bg-gray-800/40'
                                  }
                                >
                                  <td className="px-5 py-3 font-bold">#{row.rank ?? idx + 1}</td>
                                  <td className="px-5 py-3">
                                    <p className="font-semibold">{row.user?.name || 'Student'}</p>
                                    <p className="text-xs text-slate-500">{row.user?.email}</p>
                                  </td>
                                  <td className="px-5 py-3 text-xs">
                                    {row.user?.rollNumber || '—'} · {row.user?.department || '—'}
                                  </td>
                                  <td className="px-5 py-3 text-right font-semibold">
                                    {row.problemsSolved ?? 0}
                                  </td>
                                  <td className="px-5 py-3 text-right font-bold text-amber-600 dark:text-indigo-400">
                                    {row.totalScore}
                                  </td>
                                  <td className="px-5 py-3 text-right">
                                    {row.isDisqualified ? (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                                        <ShieldAlert className="w-3 h-3" />
                                        Disqualified
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                                        Active
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            )}

            {/* TAB 4: CODE REVIEW & MANUAL GRADING */}
            {activeTab === 'submissions' && (
              <div className="space-y-4">
                {/* Filter Bar */}
                <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by student name, email, roll no, or problem..."
                      value={submissionSearch}
                      onChange={(e) => setSubmissionSearch(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={verdictFilter}
                      onChange={(e) => setVerdictFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800"
                    >
                      <option value="">All Verdicts</option>
                      <option value="accepted">Accepted</option>
                      <option value="wrong_answer">Wrong Answer</option>
                      <option value="time_limit_exceeded">TLE</option>
                      <option value="runtime_error">Runtime Error</option>
                      <option value="compilation_error">Compilation Error</option>
                    </select>

                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={flaggedOnly}
                        onChange={(e) => setFlaggedOnly(e.target.checked)}
                        className="rounded text-rose-600"
                      />
                      <span>Flagged / Disqualified Only</span>
                    </label>
                  </div>
                </div>

                {/* Submissions Table */}
                <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 overflow-hidden">
                  {submissionsLoading ? (
                    <div className="p-12 flex justify-center">
                      <div className="animate-spin h-8 w-8 border-4 border-amber-500 dark:border-indigo-500 border-t-transparent rounded-full" />
                    </div>
                  ) : filteredSubmissions.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No submissions match the selected filters.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-gray-950/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-5 py-3">Student</th>
                            <th className="px-5 py-3">Problem</th>
                            <th className="px-5 py-3">Language</th>
                            <th className="px-5 py-3">Verdict</th>
                            <th className="px-5 py-3 text-right">Score</th>
                            <th className="px-5 py-3">Integrity</th>
                            <th className="px-5 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                          {filteredSubmissions.map((sub) => (
                            <tr
                              key={sub._id}
                              className="hover:bg-amber-50/40 dark:hover:bg-gray-800/40 transition-colors"
                            >
                              <td className="px-5 py-3.5">
                                <p className="font-semibold">{sub.user?.name || 'Student'}</p>
                                <p className="text-xs text-slate-500">
                                  {sub.user?.rollNumber || sub.user?.email}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 font-medium">
                                {sub.problem?.title || 'Problem'}
                              </td>
                              <td className="px-5 py-3.5 uppercase text-xs font-bold">
                                {sub.language}
                              </td>
                              <td className="px-5 py-3.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                    sub.verdict === 'accepted'
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                                  }`}
                                >
                                  {sub.verdict.replace(/_/g, ' ')}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right font-bold">
                                {sub.manualScore !== null && sub.manualScore !== undefined
                                  ? `${sub.manualScore} (Manual)`
                                  : sub.score ?? 0}
                              </td>
                              <td className="px-5 py-3.5 text-xs">
                                {sub.isDisqualified ? (
                                  <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                                    <ShieldAlert className="w-3.5 h-3.5" />
                                    Disqualified
                                  </span>
                                ) : sub.isCheatingFlagged ? (
                                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                                    <Flag className="w-3.5 h-3.5" />
                                    Flagged
                                  </span>
                                ) : (
                                  <span className="text-slate-400">
                                    Tabs: {sub.tabSwitchCount ?? 0} · Pastes: {sub.pasteCount ?? 0}
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => openGradeDrawer(sub)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-indigo-950/60 text-amber-700 dark:text-indigo-300 hover:bg-amber-100 dark:hover:bg-indigo-900/60 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  View &amp; Grade
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: TEACHERS MANAGEMENT (College Admin & Super Admin only) */}
            {activeTab === 'teachers' && canManage && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">College Teachers</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Teachers can view contest reports, inspect student code, and evaluate submissions, but cannot create, edit, or delete contests.
                    </p>
                  </div>
                  <button
                    onClick={() => setTeacherModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-sm hover:opacity-95 shrink-0"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Teacher
                  </button>
                </div>

                <div className="rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 overflow-hidden shadow-xs">
                  {teachersLoading ? (
                    <div className="p-10 text-center text-sm text-slate-500">Loading teachers...</div>
                  ) : teachers.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No teachers added yet. Click &ldquo;Add Teacher&rdquo; to invite/create teachers for {college?.name || 'your college'}.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-gray-950/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-5 py-3">Name</th>
                            <th className="px-5 py-3">Email</th>
                            <th className="px-5 py-3">Department</th>
                            <th className="px-5 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                          {teachers.map((t) => (
                            <tr key={t._id} className="hover:bg-amber-50/40 dark:hover:bg-gray-800/40">
                              <td className="px-5 py-3.5 font-semibold">{t.name}</td>
                              <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{t.email}</td>
                              <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                                {t.department || '—'}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => handleRemoveTeacher(t._id, t.name)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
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
              </div>
            )}
          </>
        )}
      </main>

      {/* Add Teacher Modal */}
      {teacherModalOpen && canManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Add College Teacher</h2>
              <button
                onClick={() => setTeacherModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTeacher} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prof. Ananya Verma"
                  value={teacherForm.name}
                  onChange={(e) => setTeacherForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="teacher@college.edu"
                  value={teacherForm.email}
                  onChange={(e) => setTeacherForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Password (required for new user)
                </label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={teacherForm.password}
                  onChange={(e) => setTeacherForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
                  <input
                    type="text"
                    placeholder="CSE"
                    value={teacherForm.department}
                    onChange={(e) => setTeacherForm((p) => ({ ...p, department: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={teacherForm.phone}
                    onChange={(e) => setTeacherForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setTeacherModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={teacherSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white disabled:opacity-60"
                >
                  {teacherSubmitting ? 'Adding...' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Contest Modal */}
      {contestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">
                {editingContestId ? 'Edit College Contest' : 'Host New College Contest'}
              </h2>
              <button
                onClick={() => setContestModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleContestSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Contest Title *
                </label>
                <input
                  type="text"
                  required
                  value={contestForm.title}
                  onChange={(e) => setContestForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Campus DSA Qualifier Round 1"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Description / Rules
                </label>
                <textarea
                  rows={3}
                  value={contestForm.description}
                  onChange={(e) => setContestForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Contest rules, grading criteria, and eligibility..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={contestForm.startTime}
                    onChange={(e) => setContestForm((p) => ({ ...p, startTime: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    End Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={contestForm.endTime}
                    onChange={(e) => setContestForm((p) => ({ ...p, endTime: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={contestForm.difficulty}
                    onChange={(e) => setContestForm((p) => ({ ...p, difficulty: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Invite Code
                  </label>
                  <input
                    type="text"
                    value={contestForm.accessCode}
                    onChange={(e) => setContestForm((p) => ({ ...p, accessCode: e.target.value }))}
                    placeholder="Auto if empty"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Max Participants
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={contestForm.maxParticipants}
                    onChange={(e) => setContestForm((p) => ({ ...p, maxParticipants: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Allowed College Email Domains (Optional, comma-separated)
                </label>
                <input
                  type="text"
                  value={contestForm.allowedEmailDomains}
                  onChange={(e) =>
                    setContestForm((p) => ({ ...p, allowedEmailDomains: e.target.value }))
                  }
                  placeholder="e.g. nit.ac.in"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Problem IDs (comma-separated ObjectIds)
                </label>
                <input
                  type="text"
                  value={contestForm.problemIds}
                  onChange={(e) => setContestForm((p) => ({ ...p, problemIds: e.target.value }))}
                  placeholder="Optional: paste problem IDs separated by commas"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 text-sm font-mono"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setContestModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={contestSubmitting}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-md disabled:opacity-60"
                >
                  {contestSubmitting
                    ? 'Saving...'
                    : editingContestId
                    ? 'Update Contest'
                    : 'Create Contest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Code Viewer & Manual Grading Drawer */}
      {activeSubmission && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl h-full overflow-y-auto bg-white dark:bg-gray-900 border-l border-amber-200/80 dark:border-gray-800 shadow-2xl p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">
                  {activeSubmission.user?.name || 'Student'} — {activeSubmission.problem?.title || 'Submission'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeSubmission.user?.email} · Roll: {activeSubmission.user?.rollNumber || '—'} ·{' '}
                  {activeSubmission.language.toUpperCase()} · Verdict:{' '}
                  <strong className="uppercase">{activeSubmission.verdict}</strong>
                </p>
              </div>
              <button
                onClick={() => setActiveSubmission(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Anti-Cheat Telemetry */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 p-3">
                <span className="text-slate-400 block">Tab Switches</span>
                <span className="text-base font-bold">{activeSubmission.tabSwitchCount ?? 0}</span>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 p-3">
                <span className="text-slate-400 block">Paste Events</span>
                <span className="text-base font-bold">{activeSubmission.pasteCount ?? 0}</span>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-gray-950 border border-slate-200 dark:border-gray-800 p-3">
                <span className="text-slate-400 block">Auto Score</span>
                <span className="text-base font-bold">{activeSubmission.score ?? 0}</span>
              </div>
            </div>

            {/* Source Code Viewer */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Submitted Source Code
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(activeSubmission.sourceCode || '');
                    showToast('success', 'Source code copied');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-indigo-400"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Code
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 border border-slate-800 leading-relaxed">
                <code>{activeSubmission.sourceCode || '// No source code available'}</code>
              </pre>
            </div>

            {/* Manual Grading & Cheating Flag Form */}
            <form
              onSubmit={handleGradeSubmit}
              className="space-y-4 rounded-2xl bg-slate-50 dark:bg-gray-950/70 border border-slate-200 dark:border-gray-800 p-4"
            >
              <h3 className="text-sm font-bold">Manual Grading &amp; Anti-Cheat Action</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Manual Score Override (leave empty to keep auto-score)
                </label>
                <input
                  type="number"
                  value={gradeForm.manualScore}
                  onChange={(e) => setGradeForm((p) => ({ ...p, manualScore: e.target.value }))}
                  placeholder="e.g. 0 or 100"
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gradeForm.isCheatingFlagged}
                    onChange={(e) =>
                      setGradeForm((p) => ({ ...p, isCheatingFlagged: e.target.checked }))
                    }
                    className="rounded"
                  />
                  <span>Flag for Cheating / Plagiarism</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-medium text-rose-600 dark:text-rose-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gradeForm.isDisqualified}
                    onChange={(e) =>
                      setGradeForm((p) => ({
                        ...p,
                        isDisqualified: e.target.checked,
                        isCheatingFlagged: e.target.checked ? true : p.isCheatingFlagged,
                      }))
                    }
                    className="rounded"
                  />
                  <span>Disqualify Student from Contest</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Reviewer / Disqualification Note
                </label>
                <textarea
                  rows={2}
                  value={gradeForm.gradingNote}
                  onChange={(e) => setGradeForm((p) => ({ ...p, gradingNote: e.target.value }))}
                  placeholder="Reason for manual score adjustment or cheating flag..."
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveSubmission(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={gradeSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 dark:from-indigo-600 dark:to-indigo-700 text-white shadow-sm disabled:opacity-60"
                >
                  {gradeSubmitting ? 'Saving...' : 'Save Grading Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

