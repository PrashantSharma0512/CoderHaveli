'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Compiler from '../components/Compiler/Compiler';
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  useToast,
  useBreakpointValue
} from '@chakra-ui/react';
import { TiDocumentText } from "react-icons/ti";
import { MdOndemandVideo } from "react-icons/md";
import { RxCountdownTimer } from "react-icons/rx";
import { TfiCommentAlt } from "react-icons/tfi";
import { HiOutlineLightBulb, HiOutlineCode } from "react-icons/hi";
import { FiCheckCircle } from "react-icons/fi";
import { RiLightbulbLine } from "react-icons/ri";
import { useSelector } from 'react-redux';
import Submission from '../components/utils/Submission';
import ProblemEditorialTab from '../components/practice/ProblemEditorialTab';
import { Katex, RenderMathText } from '../components/utils/KatexRenderer';
import { useParams } from 'react-router';
import Loading from '../components/utils/Loading';
import { FaTag } from 'react-icons/fa6';
import axiosInstance from '../components/helper/axiosInstance';
import Comment from '../components/utils/Comment';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Bookmark,
  Code2,
  FlaskConical,
  Terminal,
  FileText,
  Play,
  CheckCircle2,
} from 'lucide-react';

function Practice() {
  const router = useRouter();
  const [solved, setSolved] = useState(false);
  const [problemList, setProblemList] = useState([]);
  const [editorialData, setEditorialData] = useState([]);
  const [adjacentIds, setAdjacentIds] = useState({ prev: null, next: null });
  const [loading, setLoading] = useState(true);
  const [testcases, setTestcases] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const slug = useParams();
  const id = slug?.['*'] || (Array.isArray(slug?.slug) ? slug.slug[0] : slug?.slug) || slug?.id;
  const toast = useToast();
  const userId = useSelector(state => state.login.userId);

  // Use mobile/tablet tab layout below lg (1024px)
  const isCompactLayout = useBreakpointValue({ base: true, lg: false });
  const [mobileTab, setMobileTab] = useState('problem'); // 'problem' | 'code' | 'testcases' | 'results'
  const compilerActionsRef = useRef(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Drag to resize state (desktop only)
  const [leftPanelWidth, setLeftPanelWidth] = useState(42);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isCompactLayout) {
      const savedWidth = localStorage.getItem('editor-panel-width');
      if (savedWidth) {
        const parsed = parseFloat(savedWidth);
        if (!Number.isNaN(parsed)) setLeftPanelWidth(Math.min(Math.max(parsed, 24), 75));
      }
    }
  }, [isCompactLayout]);

  useEffect(() => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarkedProblems') || '{}');
    setIsBookmarked(!!bookmarks[id]);
  }, [id]);

  const toggleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('bookmarkedProblems') || '{}');
    if (bookmarks[id]) {
      delete bookmarks[id];
      toast({ title: 'Removed from bookmarks', status: 'info', duration: 2000 });
    } else {
      bookmarks[id] = true;
      toast({ title: 'Added to bookmarks', status: 'success', duration: 2000 });
    }
    localStorage.setItem('bookmarkedProblems', JSON.stringify(bookmarks));
    setIsBookmarked(!isBookmarked);
  };

  useEffect(() => {
    if (!id) return;
    const fetchProblemData = async () => {
      try {
        setLoading(true);
        const [problemRes, editorialRes] = await Promise.all([
          axiosInstance.get(`/api/problem/get-problem-by-id?id=${id}`),
          axiosInstance.get(`/api/problem/get-editorial/${id}`),
        ]);
        setProblemList(problemRes.data || []);
        if (editorialRes?.data && Array.isArray(editorialRes.data)) {
          setEditorialData(editorialRes.data.sort((a, b) => a.order - b.order));
        }
        setTestcases(problemRes?.data?.[0]?.problemExample || []);
      } catch (err) {
        toast({
          title: 'Error loading problem',
          description: err.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProblemData();
  }, [id]);

  // Fetch lightweight problem neighbor IDs for Prev/Next navigation
  useEffect(() => {
    const curProblem = problemList[0];
    if (!curProblem?._id) return;
    axiosInstance
      .get('/api/problem?paginated=true&page=1&limit=100')
      .then((res) => {
        const list = res.data?.problems || [];
        const idx = list.findIndex(
          (p) => String(p._id) === String(curProblem._id) || String(p.quesId) === String(curProblem.quesId)
        );
        if (idx !== -1) {
          setAdjacentIds({
            prev: idx > 0 ? list[idx - 1]._id : null,
            next: idx < list.length - 1 ? list[idx + 1]._id : null,
          });
        }
      })
      .catch(() => {});
  }, [problemList]);

  const handleMouseDown = (e) => {
    if (isCompactLayout) return;
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !containerRef.current || isCompactLayout) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - containerRect.left;
    const percentage = (mouseX / containerRect.width) * 100;
    const newWidth = Math.min(Math.max(percentage, 24), 75);
    setLeftPanelWidth(newWidth);
  };

  const handleMouseUp = () => {
    if (isCompactLayout) return;
    setIsDragging(false);
    localStorage.setItem('editor-panel-width', leftPanelWidth);
  };

  const handleDoubleClick = () => {
    if (isCompactLayout) return;
    setLeftPanelWidth(42);
    localStorage.setItem('editor-panel-width', 42);
  };

  useEffect(() => {
    if (isDragging && !isCompactLayout) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, isCompactLayout]);

  const problem = problemList[0] || {};
  const sortedEditorial = editorialData;

  useEffect(() => {
    if (!userId || !problem?.quesId) return;
    axiosInstance
      .get('/api/problem/user-stats')
      .then((res) => {
        const ids = res.data?.data?.solvedQuesIds || [];
        if (ids.map(String).includes(String(problem.quesId))) {
          setSolved(true);
        }
      })
      .catch(() => {});

    const onSubSaved = (e) => {
      if (String(e?.detail?.quesId) === String(problem.quesId) && e?.detail?.isFullyPassed) {
        setSolved(true);
      }
    };
    window.addEventListener('coderhaveli-submission-saved', onSubSaved);
    return () => window.removeEventListener('coderhaveli-submission-saved', onSubSaved);
  }, [userId, problem?.quesId]);

  if (loading) return <Loading />;

  const renderMathJax = (content) => {
    if (!content) return null;
    return <RenderMathText content={content} />;
  };

  const renderInlineMathJax = (content) => {
    if (!content) return null;
    const cleaned = String(content).trim().replace(/^(\$|\\\()/, '').replace(/(\$|\\\))$/, '');
    return <Katex math={cleaned} block={false} />;
  };

  const diffLower = String(problem.difficulty || '').toLowerCase();
  const difficultyBadgeClass =
    diffLower === 'easy'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
      : diffLower === 'medium'
        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';

  return (
    <div className="flex flex-col bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-gray-100 h-[calc(100dvh-76px)] min-h-[540px] overflow-hidden">
      {/* Compact Workspace Sub-Header (LeetCode-style: Left Nav | Center Run & Submit | Right Status) */}
      <div className="min-h-12 px-3 sm:px-4 py-1.5 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2 shrink-0">
        {/* Left: Problems + Prev/Next + Title */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-800 border border-slate-200 dark:border-gray-700 shrink-0"
            title="All Problems"
          >
            <List className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Problems</span>
          </Link>

          <div className="flex items-center border border-slate-200 dark:border-gray-700 rounded-md overflow-hidden shrink-0">
            <button
              type="button"
              disabled={!adjacentIds.prev}
              onClick={() => adjacentIds.prev && router.push(`/problem/${adjacentIds.prev}`)}
              className="p-1.5 text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              title="Previous problem"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-slate-200 dark:bg-gray-700" />
            <button
              type="button"
              disabled={!adjacentIds.next}
              onClick={() => adjacentIds.next && router.push(`/problem/${adjacentIds.next}`)}
              className="p-1.5 text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              title="Next problem"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <h1 className="hidden md:block text-xs sm:text-sm font-bold truncate text-slate-900 dark:text-white">
            {problem.quesId ? `${problem.quesId}. ` : ''}{problem.quesName}
          </h1>

          {problem.difficulty && (
            <span className={`hidden xl:inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold capitalize border shrink-0 ${difficultyBadgeClass}`}>
              {problem.difficulty}
            </span>
          )}
        </div>

        {/* Center: Run & Submit (LeetCode New UI style) */}
        <div className="flex items-center justify-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isExecuting}
            onClick={() => compilerActionsRef.current?.run?.()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isExecuting
                ? 'bg-slate-100 dark:bg-gray-800 text-slate-400 border-transparent cursor-not-allowed'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-slate-800 dark:text-gray-100 border-slate-200 dark:border-gray-700'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 fill-current" />
            <span>{isExecuting ? 'Running...' : 'Run'}</span>
          </button>
          <button
            type="button"
            disabled={isExecuting}
            onClick={() => compilerActionsRef.current?.submit?.()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isExecuting
                ? 'bg-amber-500/60 text-white cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isExecuting ? 'Submitting...' : 'Submit'}</span>
          </button>
        </div>

        {/* Right: Solved + Bookmark */}
        <div className="flex items-center justify-end gap-2 flex-1 min-w-0">
          {solved && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <FiCheckCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Solved</span>
            </span>
          )}
          <button
            type="button"
            onClick={toggleBookmark}
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-600 dark:text-amber-400'
                : 'border-slate-200 dark:border-gray-700 text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-800'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark problem'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Layout (< 1024px): Dedicated 4-Tab Experience */}
      {isCompactLayout ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="px-2 py-1.5 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 shrink-0">
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-gray-950 rounded-lg">
              {[
                { id: 'problem', label: 'Description', Icon: FileText },
                { id: 'code', label: 'Code', Icon: Code2 },
                { id: 'testcases', label: 'Test Cases', Icon: FlaskConical },
                { id: 'results', label: 'Results', Icon: Terminal },
              ].map(({ id: tabId, label, Icon }) => {
                const active = mobileTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setMobileTab(tabId)}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-gray-800 text-amber-600 dark:text-amber-400 shadow-2xs'
                        : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Keep both mounted so code & editor state persist across tab switches */}
          <div className={`flex-1 min-h-0 overflow-hidden ${mobileTab === 'problem' ? 'flex flex-col' : 'hidden'}`}>
            <ProblemDescriptionPanel
              problem={problem}
              solved={solved}
              sortedEditorial={sortedEditorial}
              renderMathJax={renderMathJax}
              renderInlineMathJax={renderInlineMathJax}
              quesId={problem.quesId}
              isBookmarked={isBookmarked}
              toggleBookmark={toggleBookmark}
              difficultyBadgeClass={difficultyBadgeClass}
            />
          </div>

          <div className={`flex-1 min-h-0 overflow-hidden ${mobileTab !== 'problem' ? 'flex flex-col' : 'hidden'}`}>
            <Compiler
              testcase={testcases}
              quesId={problem.quesId}
              starterCodes={problem.starterCodes}
              mobileSection={mobileTab === 'problem' ? 'code' : mobileTab}
              onMobileRun={() => setMobileTab('results')}
              actionsRef={compilerActionsRef}
              onLoadingChange={setIsExecuting}
            />
          </div>
        </div>
      ) : (
        /* Desktop Layout (>= 1024px): Resizable Split Workspace */
        <div
          ref={containerRef}
          className="flex-1 flex flex-row w-full min-h-0 overflow-hidden p-2 gap-1.5 bg-slate-100 dark:bg-gray-950"
        >
          {/* Left Panel: Problem Description */}
          <div
            className="h-full flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900"
            style={{
              width: `${leftPanelWidth}%`,
              minWidth: '24%',
              maxWidth: '75%',
            }}
          >
            <ProblemDescriptionPanel
              problem={problem}
              solved={solved}
              sortedEditorial={sortedEditorial}
              renderMathJax={renderMathJax}
              renderInlineMathJax={renderInlineMathJax}
              quesId={problem.quesId}
              isBookmarked={isBookmarked}
              toggleBookmark={toggleBookmark}
              difficultyBadgeClass={difficultyBadgeClass}
            />
          </div>

          {/* Resizable Drag Handle */}
          <div
            className={`w-1.5 rounded-full cursor-col-resize transition-colors flex items-center justify-center group ${
              isDragging
                ? 'bg-amber-500'
                : 'bg-transparent hover:bg-amber-500/70'
            }`}
            onMouseDown={handleMouseDown}
            onDoubleClick={handleDoubleClick}
            title="Drag to resize · Double-click to reset"
          >
            <div className="w-0.5 h-8 rounded-full bg-slate-300 dark:bg-gray-700 group-hover:bg-white" />
          </div>

          {/* Right Panel: Code Editor & Console */}
          <div className="flex-1 min-w-0 h-full overflow-hidden rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <Compiler
              testcase={testcases}
              quesId={problem.quesId}
              starterCodes={problem.starterCodes}
              actionsRef={compilerActionsRef}
              onLoadingChange={setIsExecuting}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ProblemDescriptionPanel({
  problem,
  sortedEditorial,
  renderMathJax,
  quesId,
  difficultyBadgeClass,
}) {
  const hintsRef = useRef(null);
  const topicsRef = useRef(null);

  const scrollToHints = () => {
    hintsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTopics = () => {
    topicsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Tabs variant='unstyled' isLazy className="h-full flex flex-col overflow-hidden">
      <TabList className='sticky top-0 z-10 bg-slate-50 dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 overflow-x-auto no-scrollbar flex-shrink-0 px-2'>
        {[
          { icon: <TiDocumentText size={17} />, label: 'Description' },
          { icon: <MdOndemandVideo size={17} />, label: 'Editorial' },
          { icon: <RxCountdownTimer size={17} />, label: 'Submissions' },
          { icon: <TfiCommentAlt size={15} />, label: 'Comments' }
        ].map((tab, index) => (
          <Tab
            key={index}
            _selected={{
              color: 'amber.500',
              borderBottom: '2px solid',
              borderColor: 'amber.500'
            }}
            className='flex items-center gap-1.5 py-2.5 px-3 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors text-xs sm:text-sm font-semibold flex-shrink-0 cursor-pointer'
          >
            {tab.icon}
            <span>{tab.label}</span>
          </Tab>
        ))}
      </TabList>

      <TabPanels className='flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-white dark:bg-gray-950'>
        {/* Description Tab */}
        <TabPanel className='p-0 space-y-5'>
          <div className="space-y-3">
            <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug'>
              {problem.quesId}. {problem.quesName}
            </h2>

            <div className='flex flex-wrap items-center gap-2'>
              {problem.difficulty && (
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold capitalize border ${difficultyBadgeClass}`}>
                  {problem.difficulty}
                </span>
              )}
              {problem.hints?.length > 0 && (
                <button
                  type="button"
                  onClick={scrollToHints}
                  className='inline-flex items-center gap-1.5 cursor-pointer px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors text-slate-700 dark:text-slate-300'
                >
                  <HiOutlineLightBulb size={14} className='text-amber-500' />
                  Hints
                </button>
              )}
              {problem.tags?.length > 0 && (
                <button
                  type="button"
                  onClick={scrollToTopics}
                  className='inline-flex items-center gap-1.5 cursor-pointer px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors text-slate-700 dark:text-slate-300'
                >
                  <FaTag size={12} className='text-amber-500' />
                  Topics
                </button>
              )}
            </div>
          </div>

          {/* Problem Statement */}
          <div className='prose prose-sm sm:prose-base prose-slate dark:prose-invert max-w-none break-words text-slate-800 dark:text-slate-200 [&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:overflow-x-visible [&_pre]:bg-slate-50 [&_pre]:dark:bg-gray-900 [&_pre]:border [&_pre]:border-slate-200 [&_pre]:dark:border-gray-800 [&_pre]:rounded-lg [&_pre]:p-3.5 [&_pre]:text-xs [&_pre]:sm:text-sm [&_code]:break-words [&_code]:font-mono'>
            {renderMathJax(problem.quesDesc)}
          </div>

          {/* Structured Examples Fallback */}
          {(!/Example\s*1:?/i.test(problem.quesDesc || '')) && problem.problemExample?.map((exmp, i) => (
            <div key={i} className='bg-slate-50 dark:bg-gray-900 p-4 rounded-lg border border-slate-200 dark:border-gray-800 break-words space-y-2'>
              <h3 className='text-sm font-bold text-slate-900 dark:text-white'>Example {i + 1}</h3>
              <div className='space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300'>
                <p><span className='font-semibold text-slate-900 dark:text-white'>Input:</span> <code className="break-words whitespace-pre-wrap font-mono bg-white dark:bg-gray-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-gray-800">{exmp.input}</code></p>
                <p><span className='font-semibold text-slate-900 dark:text-white'>Output:</span> <code className="break-words whitespace-pre-wrap font-mono bg-white dark:bg-gray-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-gray-800">{exmp.output}</code></p>
                {exmp.explaination && <p className="break-words"><span className='font-semibold text-slate-900 dark:text-white'>Explanation:</span> {exmp.explaination}</p>}
              </div>
            </div>
          ))}

          {/* Constraints */}
          {(!/Constraints:?/i.test(problem.quesDesc || '')) && problem.constraints?.length > 0 && (
            <div className="pt-2">
              <h3 className='text-sm font-bold mb-2 text-slate-900 dark:text-white'>Constraints</h3>
              <ul className='list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono'>
                {problem.constraints.map((c, i) => (
                  <li className='break-words' key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Topics */}
          {problem.tags?.length > 0 && (
            <div ref={topicsRef} className="pt-2 border-t border-slate-200 dark:border-gray-800">
              <h3 className='text-xs font-bold uppercase tracking-wider mb-2.5 text-slate-500 dark:text-slate-400'>Topics</h3>
              <div className='flex flex-wrap gap-1.5'>
                {problem.tags.map((tag, i) => (
                  <span key={i} className='px-2.5 py-1 text-xs font-medium rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-gray-800'>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Hints */}
          {problem.hints?.length > 0 && (
            <div ref={hintsRef} className="pt-2 border-t border-slate-200 dark:border-gray-800">
              <h3 className='text-xs font-bold uppercase tracking-wider mb-2.5 text-slate-500 dark:text-slate-400' id='hint'>Hints</h3>
              <Accordion allowToggle>
                {problem.hints.map((hint, i) => (
                  <AccordionItem key={i} border='none' className='mb-2'>
                    <AccordionButton className='flex justify-between items-center p-3 bg-slate-50 hover:bg-slate-100 dark:bg-gray-900 dark:hover:bg-gray-800 rounded-lg border border-slate-200 dark:border-gray-800 text-xs sm:text-sm font-medium'>
                      <div className='flex items-center gap-2'>
                        <RiLightbulbLine size={16} className='text-amber-500' />
                        <span className='text-slate-800 dark:text-slate-200'>Hint {i + 1}</span>
                      </div>
                      <AccordionIcon className='text-slate-500 dark:text-slate-400' />
                    </AccordionButton>
                    <AccordionPanel pb={4} className='bg-slate-50/70 dark:bg-gray-900/60 rounded-b-lg mt-1 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-gray-800'>
                      {renderMathJax(hint)}
                    </AccordionPanel>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
        </TabPanel>

        {/* Editorial Tab */}
        <TabPanel className='p-0'>
          <ProblemEditorialTab sortedEditorial={sortedEditorial} />
        </TabPanel>

        {/* Submissions Tab */}
        <TabPanel className='p-0'>
          <Submission quesId={quesId} />
        </TabPanel>

        {/* Comments Tab */}
        <TabPanel className='p-0'>
          <Comment quesId={quesId} />
        </TabPanel>
      </TabPanels>
    </Tabs>
  );
}

export default Practice;
