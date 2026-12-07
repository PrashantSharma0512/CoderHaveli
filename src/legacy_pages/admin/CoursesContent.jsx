'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import {
  BookOpen,
  Plus,
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  ArrowLeft,
  Save,
  ChevronUp,
  ChevronDown,
  HelpCircle,
  Code2,
  Layers,
  Video,
  FileText,
} from 'lucide-react';
import axiosInstance from '../../components/helper/axiosInstance';
import toast from '@/components/common/CoderHaveliToast';

const emptyLesson = () => ({
  title: 'New Lesson',
  duration: '20',
  description: '',
  videoUrl: '',
  sections: [
    {
      heading: '1. Introduction',
      paragraphs: [''],
      bulletPoints: [],
      codeBlock: { language: 'javascript', title: '', code: '' },
      callout: { title: '', body: '' },
    },
  ],
  diagrams: [],
  quiz: [],
});

const emptyQuestion = (idx = 1) => ({
  id: `q-${Date.now()}-${idx}`,
  question: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
});

const emptyCourseForm = () => ({
  _id: null,
  title: '',
  description: '',
  about: '',
  category: 'System Design',
  duration: '10 hours',
  courseFormat: 'text',
  imageUrl: '/courses/system-design-banner.jpg',
  whatYouWillLearnText: '',
  lessons: [emptyLesson()],
});

export default function CoursesContent({ initialMode = 'list' }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');

  const [mode, setMode] = useState(initialMode); // 'list' | 'edit'
  const [form, setForm] = useState(emptyCourseForm);
  const [editorTab, setEditorTab] = useState('details'); // 'details' | 'lessons'
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [diagramsDraft, setDiagramsDraft] = useState('[]');
  const [showBankPicker, setShowBankPicker] = useState(false);
  const [bankQuestions, setBankQuestions] = useState([]);
  const [bankSearch, setBankSearch] = useState('');

  const openQuestionBankPicker = async () => {
    try {
      const res = await axiosInstance.get('/api/admin/question-bank');
      if (res.data?.success) {
        setBankQuestions(res.data.data || []);
      }
      setShowBankPicker(true);
    } catch (err) {
      toast.error('Failed to load Question Bank');
    }
  };

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/api/admin/courses');
      if (res.data?.success) {
        setCourses(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch admin courses:', err);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (initialMode === 'create') {
      handleStartCreate();
    }
  }, [initialMode]);

  const handleStartCreate = () => {
    const fresh = emptyCourseForm();
    setForm(fresh);
    setActiveLessonIdx(0);
    setDiagramsDraft('[]');
    setEditorTab('details');
    setMode('edit');
  };

  const handleStartEdit = async (courseId) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/api/admin/courses/${courseId}`);
      const c = res.data?.data;
      if (!c) return toast.error('Course not found');

      const normalizedLessons = (Array.isArray(c.lessons) && c.lessons.length > 0 ? c.lessons : [emptyLesson()]).map((l) => ({
        title: l.title || '',
        duration: String(l.duration || '15'),
        description: l.description || '',
        videoUrl: l.videoUrl || '',
        sections: Array.isArray(l.sections) ? l.sections : [],
        diagrams: Array.isArray(l.diagrams) ? l.diagrams : [],
        quiz: Array.isArray(l.quiz) ? l.quiz : [],
      }));

      setForm({
        _id: c._id,
        title: c.title || '',
        description: c.description || '',
        about: c.about || '',
        category: typeof c.category === 'string' ? c.category : c.category?.name || 'General',
        duration: c.duration || '10 hours',
        courseFormat: c.courseFormat || (c.isTextBased ? 'text' : 'video'),
        imageUrl: c.image?.url || '',
        whatYouWillLearnText: Array.isArray(c.whatYouWillLearn) ? c.whatYouWillLearn.join('\n') : '',
        lessons: normalizedLessons,
      });
      setActiveLessonIdx(0);
      setDiagramsDraft(JSON.stringify(normalizedLessons[0]?.diagrams || [], null, 2));
      setEditorTab('details');
      setMode('edit');
    } catch (err) {
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Delete "${course.title}"? This will hide it from students.`)) return;
    try {
      await axiosInstance.delete(`/api/admin/courses/${course._id}`);
      toast.success('Course deleted');
      setCourses((prev) => prev.filter((c) => c._id !== course._id));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete course');
    }
  };

  const selectLesson = (idx) => {
    setActiveLessonIdx(idx);
    setDiagramsDraft(JSON.stringify(form.lessons[idx]?.diagrams || [], null, 2));
  };

  const updateLessonField = (idx, field, value) => {
    setForm((prev) => {
      const nextLessons = [...prev.lessons];
      nextLessons[idx] = { ...nextLessons[idx], [field]: value };
      return { ...prev, lessons: nextLessons };
    });
  };

  const moveLesson = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= form.lessons.length) return;
    setForm((prev) => {
      const next = [...prev.lessons];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, lessons: next };
    });
    setActiveLessonIdx(target);
  };

  const addLesson = () => {
    setForm((prev) => {
      const next = [...prev.lessons, emptyLesson()];
      setActiveLessonIdx(next.length - 1);
      setDiagramsDraft('[]');
      return { ...prev, lessons: next };
    });
  };

  const removeLesson = (idx) => {
    if (form.lessons.length <= 1) return toast.error('A course must have at least 1 lesson');
    setForm((prev) => {
      const next = prev.lessons.filter((_, i) => i !== idx);
      const nextIdx = Math.min(idx, next.length - 1);
      setActiveLessonIdx(nextIdx);
      setDiagramsDraft(JSON.stringify(next[nextIdx]?.diagrams || [], null, 2));
      return { ...prev, lessons: next };
    });
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      return toast.error('Title and description are required');
    }

    // Parse active lesson diagramsDraft before saving
    let parsedDiagrams = form.lessons[activeLessonIdx]?.diagrams || [];
    if (editorTab === 'lessons') {
      try {
        const parsed = JSON.parse(diagramsDraft || '[]');
        if (!Array.isArray(parsed)) throw new Error('Diagrams must be a JSON array');
        parsedDiagrams = parsed;
      } catch (err) {
        return toast.error(`Invalid Diagrams JSON in Lesson ${activeLessonIdx + 1}: ${err.message}`);
      }
    }

    const sanitizedLessons = form.lessons.map((l, idx) => ({
      ...l,
      diagrams: idx === activeLessonIdx ? parsedDiagrams : l.diagrams || [],
      sections: (l.sections || []).map((s) => {
        const sec = {
          heading: s.heading || 'Section',
          paragraphs: Array.isArray(s.paragraphs) ? s.paragraphs.filter((p) => p !== undefined) : [],
          bulletPoints: Array.isArray(s.bulletPoints) && s.bulletPoints.length ? s.bulletPoints.filter(Boolean) : undefined,
        };
        if (s.codeBlock?.code?.trim()) {
          sec.codeBlock = {
            language: s.codeBlock.language || 'javascript',
            title: s.codeBlock.title || '',
            code: s.codeBlock.code,
          };
        }
        if (s.callout?.body?.trim()) {
          sec.callout = {
            title: s.callout.title || '💡 Interview Tip',
            body: s.callout.body,
          };
        }
        return sec;
      }),
    }));

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      about: form.about.trim(),
      category: form.category.trim() || 'General',
      duration: form.duration.trim() || '10 hours',
      courseFormat: form.courseFormat,
      imageUrl: form.imageUrl.trim(),
      whatYouWillLearn: form.whatYouWillLearnText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      lessons: sanitizedLessons,
    };

    try {
      setSaving(true);
      if (form._id) {
        await axiosInstance.put(`/api/admin/courses/${form._id}`, payload);
        toast.success('Course & content updated!');
      } else {
        await axiosInstance.post('/api/admin/courses', payload);
        toast.success('Course created!');
      }
      await fetchCourses();
      setMode('list');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const filteredCourses = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.title?.toLowerCase().includes(q) ||
      (typeof c.category === 'string' ? c.category : c.category?.name || '').toLowerCase().includes(q);
    const isText = c.courseFormat === 'text' || c.isTextBased;
    const matchesFormat =
      formatFilter === 'all' || (formatFilter === 'text' ? isText : !isText);
    return matchesSearch && matchesFormat;
  });

  if (mode === 'edit') {
    const activeLesson = form.lessons[activeLessonIdx] || emptyLesson();

    return (
      <div className="space-y-6">
        {/* Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode('list')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-amber-400 dark:hover:border-indigo-500 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Courses
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {form._id ? `Edit: ${form.title}` : 'Create New Course'}
            </h1>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveCourse}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 shadow-md cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Course & Content'}
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
          {[
            { id: 'details', label: 'Course Details & Metadata' },
            { id: 'lessons', label: `Lessons, Sections & Quizzes (${form.lessons.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEditorTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                editorTab === t.id
                  ? 'bg-amber-500 text-white dark:bg-indigo-600'
                  : 'bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {editorTab === 'details' ? (
          <form onSubmit={handleSaveCourse} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Course Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  placeholder="e.g., System Design Masterclass"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Category *</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  placeholder="e.g., System Design, JavaScript"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Format</label>
                <select
                  value={form.courseFormat}
                  onChange={(e) => setForm({ ...form, courseFormat: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                >
                  <option value="text">Text-Based (Sections, Diagrams & Quiz)</option>
                  <option value="video">Video Course (+ Topic Quiz)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Duration</label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  placeholder="e.g., 25 hours"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  placeholder="/courses/system-design-banner.jpg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Short Description *</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">Detailed About</label>
              <textarea
                rows={3}
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">What You Will Learn (1 per line)</label>
              <textarea
                rows={3}
                value={form.whatYouWillLearnText}
                onChange={(e) => setForm({ ...form, whatYouWillLearnText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
              />
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Lesson Sidebar */}
            <div className="lg:col-span-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Lessons ({form.lessons.length})
                </h3>
                <button
                  type="button"
                  onClick={addLesson}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-white dark:bg-indigo-600 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                {form.lessons.map((l, idx) => (
                  <div
                    key={idx}
                    onClick={() => selectLesson(idx)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 ${
                      idx === activeLessonIdx
                        ? 'bg-amber-50 border-amber-400 dark:bg-indigo-600/20 dark:border-indigo-500'
                        : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">
                        {idx + 1}. {l.title || 'Untitled'}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {l.sections?.length || 0} sec • {l.quiz?.length || 0} quiz
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveLesson(idx, -1); }} className="p-1 text-gray-400 hover:text-gray-700"><ChevronUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); moveLesson(idx, 1); }} className="p-1 text-gray-400 hover:text-gray-700"><ChevronDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeLesson(idx); }} className="p-1 text-rose-500 hover:text-rose-700"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Lesson Content Editor */}
            <div className="lg:col-span-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Lesson Title</label>
                  <input
                    type="text"
                    value={activeLesson.title}
                    onChange={(e) => updateLessonField(activeLessonIdx, 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Duration (min)</label>
                  <input
                    type="text"
                    value={activeLesson.duration || ''}
                    onChange={(e) => updateLessonField(activeLessonIdx, 'duration', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Lesson Description</label>
                <textarea
                  rows={2}
                  value={activeLesson.description || ''}
                  onChange={(e) => updateLessonField(activeLessonIdx, 'description', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                />
              </div>

              {form.courseFormat === 'video' && (
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Video URL</label>
                  <input
                    type="text"
                    value={activeLesson.videoUrl || ''}
                    onChange={(e) => updateLessonField(activeLessonIdx, 'videoUrl', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-sm"
                    placeholder="https://..."
                  />
                </div>
              )}

              {/* Sections */}
              <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-500" />
                    Reading Sections ({activeLesson.sections?.length || 0})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      updateLessonField(activeLessonIdx, 'sections', [
                        ...(activeLesson.sections || []),
                        { heading: 'New Section', paragraphs: [''], bulletPoints: [], codeBlock: { language: 'javascript', title: '', code: '' }, callout: { title: '', body: '' } },
                      ])
                    }
                    className="text-xs font-bold text-amber-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    + Add Section
                  </button>
                </div>

                {(activeLesson.sections || []).map((sec, sIdx) => (
                  <div key={sIdx} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={sec.heading || ''}
                        onChange={(e) => {
                          const next = [...activeLesson.sections];
                          next[sIdx] = { ...sec, heading: e.target.value };
                          updateLessonField(activeLessonIdx, 'sections', next);
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm font-semibold"
                        placeholder="Section heading"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = activeLesson.sections.filter((_, i) => i !== sIdx);
                          updateLessonField(activeLessonIdx, 'sections', next);
                        }}
                        className="text-rose-500 text-xs font-bold px-2 py-1 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>

                    <textarea
                      rows={3}
                      value={(sec.paragraphs || []).join('\n\n')}
                      onChange={(e) => {
                        const next = [...activeLesson.sections];
                        next[sIdx] = { ...sec, paragraphs: e.target.value.split('\n\n') };
                        updateLessonField(activeLessonIdx, 'sections', next);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm"
                      placeholder="Paragraphs (separate paragraphs with a blank line)"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sec.codeBlock?.title || ''}
                        onChange={(e) => {
                          const next = [...activeLesson.sections];
                          next[sIdx] = { ...sec, codeBlock: { ...(sec.codeBlock || { language: 'javascript' }), title: e.target.value } };
                          updateLessonField(activeLessonIdx, 'sections', next);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                        placeholder="Code block title (optional)"
                      />
                      <input
                        type="text"
                        value={sec.codeBlock?.language || ''}
                        onChange={(e) => {
                          const next = [...activeLesson.sections];
                          next[sIdx] = { ...sec, codeBlock: { ...(sec.codeBlock || {}), language: e.target.value } };
                          updateLessonField(activeLessonIdx, 'sections', next);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                        placeholder="Language (e.g., javascript, sql)"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={sec.codeBlock?.code || ''}
                      onChange={(e) => {
                        const next = [...activeLesson.sections];
                        next[sIdx] = { ...sec, codeBlock: { ...(sec.codeBlock || { language: 'javascript' }), code: e.target.value } };
                        updateLessonField(activeLessonIdx, 'sections', next);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-950 text-gray-100 font-mono text-xs"
                      placeholder="Code snippet (optional)"
                    />
                  </div>
                ))}
              </div>

              {/* Diagrams JSON */}
              <div className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-4">
                <label className="text-sm font-bold flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  Diagrams (JSON Array)
                </label>
                <textarea
                  rows={5}
                  value={diagramsDraft}
                  onChange={(e) => setDiagramsDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-950 text-gray-100 font-mono text-xs"
                />
              </div>

              {/* Quiz Editor */}
              <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-emerald-500" />
                    End-of-Topic Quiz ({activeLesson.quiz?.length || 0} Questions)
                  </h4>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={openQuestionBankPicker}
                      className="text-xs font-bold text-amber-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      + Link from Question Bank
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateLessonField(activeLessonIdx, 'quiz', [
                          ...(activeLesson.quiz || []),
                          emptyQuestion((activeLesson.quiz?.length || 0) + 1),
                        ])
                      }
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      + New Question
                    </button>
                  </div>
                </div>

                {showBankPicker && (
                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-indigo-950/30 border border-amber-200 dark:border-indigo-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-900 dark:text-indigo-200">
                        Pick Reusable Question from Question Bank
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowBankPicker(false)}
                        className="text-xs font-bold text-gray-500 hover:text-gray-800 dark:hover:text-white cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <input
                      type="text"
                      value={bankSearch}
                      onChange={(e) => setBankSearch(e.target.value)}
                      placeholder="Search Question Bank by keyword or category..."
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                    />
                    <div className="max-h-48 overflow-y-auto space-y-1.5">
                      {bankQuestions
                        .filter((bq) => {
                          const q = bankSearch.toLowerCase();
                          return (
                            !q ||
                            bq.question?.toLowerCase().includes(q) ||
                            bq.category?.toLowerCase().includes(q)
                          );
                        })
                        .slice(0, 30)
                        .map((bq) => {
                          const alreadyAdded = (activeLesson.quiz || []).some(
                            (existing) => String(existing._id || existing) === String(bq._id)
                          );
                          return (
                            <div
                              key={bq._id}
                              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold truncate">{bq.question}</div>
                                <div className="text-[10px] text-gray-500">{bq.category} • {bq.difficulty}</div>
                              </div>
                              <button
                                type="button"
                                disabled={alreadyAdded}
                                onClick={() => {
                                  updateLessonField(activeLessonIdx, 'quiz', [
                                    ...(activeLesson.quiz || []),
                                    bq,
                                  ]);
                                  toast.success('Linked question to lesson');
                                }}
                                className="px-2.5 py-1 rounded bg-amber-500 dark:bg-indigo-600 text-white font-bold text-[11px] disabled:opacity-40 cursor-pointer"
                              >
                                {alreadyAdded ? 'Added' : 'Add'}
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {(activeLesson.quiz || []).map((q, qIdx) => (
                  <div key={q.id || qIdx} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-600 dark:text-indigo-400">Q{qIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = activeLesson.quiz.filter((_, i) => i !== qIdx);
                          updateLessonField(activeLessonIdx, 'quiz', next);
                        }}
                        className="text-xs font-bold text-rose-500 cursor-pointer"
                      >
                        Delete Q{qIdx + 1}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={q.question || ''}
                      onChange={(e) => {
                        const next = [...activeLesson.quiz];
                        next[qIdx] = { ...q, question: e.target.value };
                        updateLessonField(activeLessonIdx, 'quiz', next);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm"
                      placeholder="Question text"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || ['', '', '', '']).map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`correct-${activeLessonIdx}-${qIdx}`}
                            checked={q.correctIndex === optIdx}
                            onChange={() => {
                              const next = [...activeLesson.quiz];
                              next[qIdx] = { ...q, correctIndex: optIdx };
                              updateLessonField(activeLessonIdx, 'quiz', next);
                            }}
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const next = [...activeLesson.quiz];
                              const nextOpts = [...(q.options || ['', '', '', ''])];
                              nextOpts[optIdx] = e.target.value;
                              next[qIdx] = { ...q, options: nextOpts };
                              updateLessonField(activeLessonIdx, 'quiz', next);
                            }}
                            className="flex-1 px-2.5 py-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                          />
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={q.explanation || ''}
                      onChange={(e) => {
                        const next = [...activeLesson.quiz];
                        next[qIdx] = { ...q, explanation: e.target.value };
                        updateLessonField(activeLessonIdx, 'quiz', next);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                      placeholder="Explanation for correct answer & why others fail"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-amber-500 dark:text-indigo-400" />
            Courses &amp; <span className="text-amber-600 dark:text-indigo-400">Content</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Create, edit, and manage free tutorials, text-based modules, diagrams, and topic quizzes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Course
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title or category..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'text', label: 'Text-Based' },
            { id: 'video', label: 'Video' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormatFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                formatFilter === f.id
                  ? 'bg-amber-500 text-white dark:bg-indigo-600'
                  : 'bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Courses List */}
      {loading ? (
        <div className="py-12 text-center text-sm text-gray-500">Loading courses...</div>
      ) : filteredCourses.length === 0 ? (
        <div className="py-12 text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-sm text-gray-500">
          No courses found. Click &ldquo;New Course&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCourses.map((c) => {
            const isText = c.courseFormat === 'text' || c.isTextBased;
            const cat = typeof c.category === 'string' ? c.category : c.category?.name || 'General';
            return (
              <div
                key={c._id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="h-36 bg-gray-100 dark:bg-gray-950 relative overflow-hidden">
                    {c.image?.url && (
                      <img src={c.image.url} alt={c.title} className="w-full h-full object-cover" />
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white dark:bg-indigo-600">
                      {cat}
                    </span>
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-900/80 text-white">
                      {isText ? <Code2 className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                      {isText ? 'Text + Quiz' : 'Video'}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-base text-gray-900 dark:text-white line-clamp-1">
                      {c.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                      {c.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                      <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800">{c.lessonCount} Lessons</span>
                      <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800">{c.quizCount} Quizzes</span>
                      <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800">{c.diagramCount} Diagrams</span>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                  <Link
                    to={`/tutorial-page?id=${c._id}&type=${c.type || 'tutorial'}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-indigo-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(c._id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-indigo-950/60 dark:text-indigo-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Content
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCourse(c)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      title="Delete course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

