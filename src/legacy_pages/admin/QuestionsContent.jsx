// components/admin/QuestionsContent.js
import React, { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import QuestionsTable from './QuestionsTable';
import QuestionModal from './QuestionModal';
import AdminPagination from './AdminPagination';
import toast from '@/components/common/CoderHaveliToast';
import axiosInstance from '../../components/helper/axiosInstance';

const QuestionsContent = ({ questions: initialQuestions = [], setQuestions: setParentQuestions }) => {
  const [questions, setQuestions] = useState(initialQuestions);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    quesId: '',
    title: '',
    description: '',
    languages: ['javascript', 'python', 'java', 'cpp'],
    difficulty: 'easy',
    tags: [],
    problemExample: '',
    hints: [],
    constraints: [],
    testCases: [],
    code: {
      javascript: '',
      python: '',
      java: '',
      cpp: ''
    }
  });

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search.trim()) params.set('search', search.trim());
      if (difficulty !== 'all') params.set('difficulty', difficulty);

      const res = await axiosInstance.get(`/api/admin/questions?${params.toString()}`);
      if (res.data?.success) {
        const list = res.data.data || [];
        setQuestions(list);
        setParentQuestions?.(list);
        setTotal(res.data.pagination?.total ?? list.length);
        setTotalPages(res.data.pagination?.pages ?? 1);
      }
    } catch (err) {
      console.error('Failed to fetch questions:', err);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, difficulty, setParentQuestions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchQuestions();
    }, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchQuestions, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const question = {
      quesId: newQuestion.quesId,
      quesName: newQuestion.title,
      quesDesc: newQuestion.description,
      languages: newQuestion.languages,
      hints: newQuestion.hints,
      testcases: newQuestion.testCases,
      constraints: newQuestion.constraints,
      difficulty: newQuestion.difficulty,
      tags: newQuestion.tags,
      code: newQuestion.code,
      createdAt: new Date().toISOString()
    };
    const response = await axiosInstance.post('/api/problem/add-question', {
      question: question
    });
    
    if (!response.data.success) {
      toast.error('Failed to add question');
      return;
    }
    toast.success('Question added successfully');
    setIsModalOpen(false);
    setNewQuestion({
      quesId: '',
      title: '',
      description: '',
      languages: ['javascript', 'python', 'java', 'cpp'],
      difficulty: 'easy',
      tags: [],
      problemExample: '',
      hints: [],
      constraints: [],
      testCases: [],
      code: {
        javascript: '',
        python: '',
        java: '',
        cpp: ''
      }
    });
    fetchQuestions();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-2">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
          Manage <span className="text-amber-600 dark:text-amber-400">Questions</span>
        </h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 text-white px-4 md:px-6 py-2 rounded-lg font-medium transition-all text-sm md:text-base w-full sm:w-auto shadow-md shadow-amber-500/20 cursor-pointer"
        >
          Add New Question
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ID, title, or tag..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
        <select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
        >
          <option value="all">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      <QuestionModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        newQuestion={newQuestion}
        setNewQuestion={setNewQuestion}
        handleSubmit={handleSubmit}
      />

      {loading ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center text-sm text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
          Loading questions...
        </div>
      ) : (
        <QuestionsTable questions={questions} />
      )}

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
        itemLabel="questions"
      />
    </div>
  );
};

export default QuestionsContent;