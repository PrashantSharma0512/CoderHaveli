'use client';

import React, { useEffect, useState, useRef } from "react";
import toast from '@/components/common/CoderHaveliToast';
import AceEditor from "react-ace";
import { CgFormatLeft } from "react-icons/cg";
import { LuFullscreen, LuMinimize2 } from "react-icons/lu";
import { GrFormEdit } from "react-icons/gr";
import { MdDelete } from "react-icons/md";
import { GrTest } from "react-icons/gr";
import { HiOutlineCode } from "react-icons/hi";
import { FiSave } from "react-icons/fi";
import {
  Box,
  ModalOverlay,
  Spinner,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { useSelector } from "react-redux";
import axiosInstance from "../helper/axiosInstance";
import {
  CheckCircle2,
  Play,
  XCircle,
  Clock,
  Cpu,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Plus,
  AlertTriangle,
  Terminal,
} from "lucide-react";
import SubmissionReportModal from "./SubmissionModal";

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box p={4} bg="red.50" border="1px" borderColor="red.200" borderRadius="md">
          <Text color="red.600">Something went wrong with the editor. Please try refreshing the page.</Text>
        </Box>
      );
    }
    return this.props.children;
  }
}

// Theme imports
import "ace-builds/src-noconflict/theme-monokai";
import "ace-builds/src-noconflict/theme-dracula";
import "ace-builds/src-noconflict/theme-tomorrow_night";
import "ace-builds/src-noconflict/theme-twilight";
import "ace-builds/src-noconflict/theme-gruvbox";
import "ace-builds/src-noconflict/theme-chaos";
import "ace-builds/src-noconflict/theme-github";
import "ace-builds/src-noconflict/theme-solarized_light";
import "ace-builds/src-noconflict/theme-xcode";
import "ace-builds/src-noconflict/theme-terminal";
import "ace-builds/src-noconflict/theme-clouds";

// Language modes
import "ace-builds/src-noconflict/mode-javascript";
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/mode-c_cpp";
import "ace-builds/src-noconflict/mode-java";
import "ace-builds/src-noconflict/mode-rust";

import "ace-builds/src-noconflict/worker-javascript";
import "ace-builds/src-noconflict/ext-language_tools";

ace.config.set(
  "basePath",
  "https://cdn.jsdelivr.net/npm/ace-builds@1.32.3/src-noconflict/"
);

ace.config.set(
  "workerPath",
  "https://cdn.jsdelivr.net/npm/ace-builds@1.32.3/src-noconflict/"
);

function Compiler({ testcase, quesId, starterCodes, mobileSection = null, onMobileRun, actionsRef, onLoadingChange }) {
  const options = [
    { name: "JavaScript", value: "javascript" },
    { name: "Python", value: "python" },
    { name: "C++", value: "cpp" },
    { name: "Java", value: "java" },
  ];

  const aceThemes = [
    { name: "xcode", label: "Xcode (Light)", type: "light" },
    { name: "github", label: "GitHub (Light)", type: "light" },
    { name: "solarized_light", label: "Solarized (Light)", type: "light" },
    { name: "clouds", label: "Clouds (Light)", type: "light" },
    { name: "tomorrow_night", label: "Tomorrow Night", type: "dark" },
    { name: "dracula", label: "Dracula", type: "dark" },
    { name: "monokai", label: "Monokai", type: "dark" },
    { name: "twilight", label: "Twilight", type: "dark" },
    { name: "gruvbox", label: "Gruvbox", type: "dark" },
    { name: "chaos", label: "Chaos", type: "dark" },
    { name: "terminal", label: "Terminal", type: "dark" },
  ];

  const [testcases, setTestcases] = useState(
    (testcase || []).map((tc, index) => ({ ...tc, id: index }))
  );
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);

  useEffect(() => {
    if (Array.isArray(testcase) && testcase.length > 0) {
      setTestcases(testcase.map((tc, index) => ({ ...tc, id: index })));
      setActiveCaseIndex(0);
    }
  }, [testcase]);

  const [selectedLang, setSelectedLang] = useState('javascript');
  const [selectedFont, setSelectedFont] = useState(15);
  const [selectedTheme, setSelectedTheme] = useState("xcode");
  const [themeOverridden, setThemeOverridden] = useState(false);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState(null);
  const [wrapEnabled, setWrapEnabled] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editTest, setEditTest] = useState({ input: "", output: "" });
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isFullscreenConsoleOpen, setIsFullscreenConsoleOpen] = useState(false);
  const [consoleCollapsed, setConsoleCollapsed] = useState(false);
  const [consoleHeight, setConsoleHeight] = useState(230);
  const [isDraggingConsole, setIsDraggingConsole] = useState(false);

  const compilerRootRef = useRef(null);
  const containerRef = useRef(null);
  const autosaveTimerRef = useRef(null);
  const isHydratingCodeRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [isEditorLoading, setIsEditorLoading] = useState(true);
  const fontSizes = [12, 13, 14, 15, 16, 18, 20, 22, 24];

  const [editorInstance, setEditorInstance] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle');

  useEffect(() => {
    if (onLoadingChange) onLoadingChange(loading);
  }, [loading, onLoadingChange]);
  // Auto-sync Ace theme with html.dark unless user manually chose one
  useEffect(() => {
    if (themeOverridden || typeof document === 'undefined') return;
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setSelectedTheme(isDark ? 'tomorrow_night' : 'xcode');
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [themeOverridden]);

  // Resize AceEditor whenever container size changes
  useEffect(() => {
    if (!containerRef.current || !editorInstance) return;
    const resizeObserver = new ResizeObserver(() => {
      if (typeof editorInstance?.resize === 'function') {
        editorInstance.resize();
      } else if (typeof editorInstance?.editor?.resize === 'function') {
        editorInstance.editor.resize();
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, [editorInstance, consoleHeight, consoleCollapsed, mobileSection]);

  // Vertical drag resize for desktop console
  useEffect(() => {
    if (!isDraggingConsole) return;
    const onMove = (e) => {
      if (!compilerRootRef.current) return;
      const rect = compilerRootRef.current.getBoundingClientRect();
      const newH = rect.bottom - e.clientY - 52; // subtract bottom action bar
      setConsoleHeight(Math.min(Math.max(newH, 130), Math.max(260, rect.height * 0.6)));
    };
    const onUp = () => setIsDraggingConsole(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDraggingConsole]);

  // Fullscreen open/exit handler
  const toggleFullScreen = async () => {
    if (!isFullScreen) {
      setIsFullScreen(true);
      try {
        if (compilerRootRef.current && !document.fullscreenElement) {
          if (compilerRootRef.current.requestFullscreen) {
            await compilerRootRef.current.requestFullscreen();
          } else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          }
        }
      } catch {
        // Fallback gracefully to fixed viewport overlay
      }
    } else {
      setIsFullScreen(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isFullScreen) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setIsFullScreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreen]);

  useEffect(() => {
    if (isFullScreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const timer = setTimeout(() => {
      if (typeof editorInstance?.resize === 'function') {
        editorInstance.resize();
      } else if (typeof editorInstance?.editor?.resize === 'function') {
        editorInstance.editor.resize();
      }
    }, 100);
    return () => {
      document.body.style.overflow = '';
      clearTimeout(timer);
    };
  }, [isFullScreen, isFullscreenConsoleOpen, editorInstance]);

  const handleEdit = (index) => {
    setEditIndex(index);
    setEditTest(testcases[index]);
  };

  const handleUpdate = () => {
    if (editTest.input.trim()) {
      setTestcases(prev =>
        prev.map((test, i) => (i === editIndex ? editTest : test))
      );
      setEditIndex(null);
      setEditTest({ input: "", output: "" });
    }
  };

  const handleAddCase = () => {
    const base = testcases[activeCaseIndex] || testcases[0] || { input: '', output: '' };
    const next = { id: Date.now(), input: base.input || '', output: base.output || '' };
    const nextList = [...testcases, next];
    setTestcases(nextList);
    setActiveCaseIndex(nextList.length - 1);
    setEditIndex(nextList.length - 1);
    setEditTest(next);
  };

  const handleDelete = (id) => {
    if (testcases.length <= 1) {
      toast.error('At least one test case is required');
      return;
    }
    const nextList = testcases.filter(test => test.id !== id);
    setTestcases(nextList);
    setActiveCaseIndex(Math.min(activeCaseIndex, nextList.length - 1));
    if (editIndex !== null) setEditIndex(null);
  };

  const OverlayOne = () => (
    <ModalOverlay
      bg='blackAlpha.400'
      backdropFilter='blur(6px)'
    />
  );

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [overlay, setOverlay] = useState(<OverlayOne />);

  const userId = useSelector((state) => state.login.userId);

  const handleRun = async () => {
    try {
      setLoading(true);
      setConsoleCollapsed(false);
      if (isFullScreen) {
        setIsFullscreenConsoleOpen(true);
      }
      setSelectedTabIndex(1);
      if (onMobileRun) onMobileRun();

      const response = await axiosInstance.post("/api/problem/run", {
        quesId: quesId,
        userId: userId,
        lang: selectedLang,
        code: code,
        testcases: testcases.map(test => ({
          input: test.input,
          output: test.output
        }))
      });
      setLoading(false);
      setOutput(response.data);
    } catch (error) {
      console.error(error);
      setLoading(false);
      setOutput({
        error: error.response?.data?.message || error.message || "An error occurred while running the code",
        isFullyPassed: false,
        passedTestCases: 0,
        totalTestCases: testcases.length
      });
    }
  };

  const handleSubmit = async () => {
    try {
      setOverlay(<OverlayOne />);
      setLoading(true);
      setOutput(null);
      onOpen();

      const response = await axiosInstance.post("/api/problem/submit", {
        quesId: quesId,
        lang: selectedLang,
        code: code,
        userId: userId
      });

      setOutput(response.data);
      setLoading(false);
      setSaveStatus('saved');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent("coderhaveli-submission-saved", {
          detail: { quesId, isFullyPassed: !!response.data?.isFullyPassed }
        }));
      }
      const ds = response.data?.dailyStreak;
      if (ds?.isDailyProblem && ds?.isNewSolve) {
        if (ds.newCoinBalance !== null && ds.newCoinBalance !== undefined) {
          window.dispatchEvent(new CustomEvent("haveli-coins-updated", { detail: { balance: ds.newCoinBalance } }));
        }
        const totalCoins = (ds.coinsEarned || 0) + (ds.bonusCoinsEarned || 0);
        if (totalCoins > 0) {
          toast.success(`AajKaSawal Solved! +${totalCoins} Haveli Coin${totalCoins === 1 ? '' : 's'} earned!`, { duration: 5000 });
        } else {
          toast.success(`AajKaSawal Solved! ${ds.currentStreak} Day Streak!`, { duration: 4000 });
        }
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
      setOutput({
        error: error.response?.data?.message || error.message || "An error occurred while submitting the code",
        isFullyPassed: false,
        passedTestCases: 0,
        totalTestCases: testcases.length
      });
    }
  };

  useEffect(() => {
    if (actionsRef) {
      actionsRef.current = { run: handleRun, submit: handleSubmit };
    }
  });

  useEffect(() => {
    if (!quesId) return;

    const langKey = (selectedLang || 'javascript').toLowerCase();
    const draftKey = `coderhaveli_code_${userId || 'guest'}_${quesId}_${langKey}`;
    let isCancelled = false;
    isHydratingCodeRef.current = true;

    let localDraft = null;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.code === 'string') {
          localDraft = parsed;
        }
      }
    } catch {
      // ignore
    }

    const starterFallback = starterCodes?.[langKey] || null;
    if (localDraft) {
      setCode(localDraft.code);
      setSaveStatus('saved');
      setIsEditorLoading(false);
    } else if (starterFallback) {
      setCode(starterFallback);
      setSaveStatus('idle');
      setIsEditorLoading(false);
    }

    const loadSavedOrStarter = async () => {
      if (!localDraft && !starterFallback) {
        setIsEditorLoading(true);
      }
      try {
        if (userId) {
          const savedRes = await axiosInstance
            .get(`/api/problem/code/${quesId}?language=${langKey}`)
            .catch(() => null);
          const cloudCode = savedRes?.data?.code;
          const cloudTime = savedRes?.data?.modifiedAt ? new Date(savedRes.data.modifiedAt).getTime() : 0;

          if (!isCancelled && typeof cloudCode === 'string') {
            if (!localDraft || cloudTime > (localDraft.updatedAt || 0)) {
              setCode(cloudCode);
              setSaveStatus('saved');
              try {
                localStorage.setItem(draftKey, JSON.stringify({ code: cloudCode, updatedAt: cloudTime || Date.now() }));
              } catch {
                // ignore
              }
              isHydratingCodeRef.current = false;
              setIsEditorLoading(false);
              return;
            }
          }
        }

        if (!localDraft && !starterFallback) {
          const response = await axiosInstance.get(
            `/api/problem/get-starter-code?quesId=${quesId}&language=${selectedLang}`
          );
          if (!isCancelled) {
            setCode(response.data.code || "");
          }
        }
      } catch (error) {
        console.error("Error loading saved/starter code:", error);
        if (!isCancelled && !localDraft && !starterFallback) {
          setCode("");
        }
      } finally {
        if (!isCancelled) {
          isHydratingCodeRef.current = false;
          setIsEditorLoading(false);
        }
      }
    };

    loadSavedOrStarter();
    return () => {
      isCancelled = true;
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [quesId, selectedLang, starterCodes, userId]);

  useEffect(() => {
    const handleLoadSubmissionCode = (e) => {
      const { quesId: targetQuesId, language, sourceCode } = e.detail || {};
      if (String(targetQuesId) !== String(quesId) || typeof sourceCode !== 'string') return;
      const langKey = (language || selectedLang).toLowerCase();
      if (langKey !== selectedLang.toLowerCase()) {
        setSelectedLang(langKey);
      }
      setCode(sourceCode);
      setSaveStatus('saved');
      try {
        const draftKey = `coderhaveli_code_${userId || 'guest'}_${quesId}_${langKey}`;
        localStorage.setItem(draftKey, JSON.stringify({ code: sourceCode, updatedAt: Date.now() }));
      } catch {
        // ignore
      }
      toast.success('Loaded submitted code into editor');
    };
    window.addEventListener('coderhaveli-load-code', handleLoadSubmissionCode);
    return () => window.removeEventListener('coderhaveli-load-code', handleLoadSubmissionCode);
  }, [quesId, selectedLang, userId]);

  const persistCodeToCloud = async (codeToSave, langToSave) => {
    if (!userId || !quesId) return;
    try {
      setSaveStatus('saving');
      await axiosInstance.post('/api/problem/save-code', {
        quesId,
        language: langToSave,
        code: codeToSave
      });
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  };

  const handleCodeChange = (newValue) => {
    setCode(newValue);
    if (isHydratingCodeRef.current || !quesId) return;

    const langKey = (selectedLang || 'javascript').toLowerCase();
    const draftKey = `coderhaveli_code_${userId || 'guest'}_${quesId}_${langKey}`;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ code: newValue, updatedAt: Date.now() }));
    } catch {
      // ignore
    }

    if (userId) {
      setSaveStatus('saving');
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
      autosaveTimerRef.current = setTimeout(() => {
        persistCodeToCloud(newValue, langKey);
      }, 1500);
    } else {
      setSaveStatus('saved');
    }
  };

  const handleResetToStarter = () => {
    const langKey = (selectedLang || 'javascript').toLowerCase();
    const draftKey = `coderhaveli_code_${userId || 'guest'}_${quesId}_${langKey}`;
    const starter = starterCodes?.[langKey] || '';
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
    setCode(starter);
    if (userId) {
      persistCodeToCloud(starter, langKey);
    } else {
      setSaveStatus('idle');
    }
    toast.success('Reset to starter code');
  };

  const hasAnyError = (out) => {
    if (!out) return false;
    if (out.error) return true;
    if (out.testResults) return out.testResults.some(test => test.error);
    return false;
  };

  const getFirstError = (out) => {
    if (out?.error) return out.error;
    if (out?.testResults) {
      const failedTest = out.testResults.find(test => test.error);
      return failedTest?.error || null;
    }
    return null;
  };

  const getVerdictInfo = (out) => {
    if (!out) return null;
    if (out.isFullyPassed) {
      return { label: 'Accepted', tone: 'emerald', Icon: CheckCircle2 };
    }
    const errText = String(getFirstError(out) || '');
    if (/time limit exceeded|timeout/i.test(errText)) {
      return { label: 'Time Limit Exceeded', tone: 'amber', Icon: Clock };
    }
    if (/compil/i.test(errText)) {
      return { label: 'Compilation Error', tone: 'rose', Icon: AlertTriangle };
    }
    if (hasAnyError(out)) {
      return { label: 'Runtime Error', tone: 'rose', Icon: AlertTriangle };
    }
    return { label: 'Wrong Answer', tone: 'rose', Icon: XCircle };
  };

  const activeCase = testcases[activeCaseIndex] || testcases[0];

  const renderTestCasesContent = () => (
    <div className="space-y-3">
      {/* Case selector pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {testcases.map((tc, idx) => {
          const isActive = idx === activeCaseIndex;
          return (
            <button
              key={tc.id ?? idx}
              type="button"
              onClick={() => {
                setActiveCaseIndex(idx);
                setEditIndex(null);
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-gray-700'
              }`}
            >
              Case {idx + 1}
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleAddCase}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-gray-800 border border-dashed border-slate-300 dark:border-gray-700 cursor-pointer"
          title="Add custom test case"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {activeCase && (
        <div className="rounded-lg border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900 p-3">
          {editIndex === activeCaseIndex ? (
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Input
                </label>
                <textarea
                  rows={2}
                  value={editTest.input}
                  onChange={(e) => setEditTest({ ...editTest, input: e.target.value })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Expected Output
                </label>
                <textarea
                  rows={2}
                  value={editTest.output}
                  onChange={(e) => setEditTest({ ...editTest, output: e.target.value })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditIndex(null)}
                  className="px-3 py-1 text-xs font-medium bg-slate-200 dark:bg-gray-800 text-slate-700 dark:text-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdate}
                  className="px-3 py-1 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <FiSave size={12} /> Save
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Input
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(activeCaseIndex)}
                    className="p-1 text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-400 cursor-pointer rounded"
                    title="Edit test case"
                  >
                    <GrFormEdit size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(activeCase.id)}
                    className="p-1 text-slate-500 hover:text-rose-500 dark:text-slate-400 cursor-pointer rounded"
                    title="Delete test case"
                  >
                    <MdDelete size={15} />
                  </button>
                </div>
              </div>
              <pre className="text-xs font-mono whitespace-pre-wrap break-words bg-white dark:bg-gray-950 border border-slate-200 dark:border-gray-800 rounded-md p-2.5 text-slate-800 dark:text-slate-200">
                {activeCase.input || '—'}
              </pre>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Expected Output
                </span>
                <pre className="text-xs font-mono whitespace-pre-wrap break-words bg-white dark:bg-gray-950 border border-slate-200 dark:border-gray-800 rounded-md p-2.5 text-slate-800 dark:text-slate-200">
                  {activeCase.output || '—'}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderResultsContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-8 space-y-3 text-amber-600 dark:text-amber-400">
          <Spinner size="md" />
          <p className="text-xs sm:text-sm font-medium">Executing test cases...</p>
        </div>
      );
    }

    if (!output) {
      return (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 dark:text-slate-400 space-y-2">
          <Terminal className="w-6 h-6 text-amber-500/80" />
          <p className="text-xs sm:text-sm">Run your code to inspect output and test results.</p>
        </div>
      );
    }

    const verdict = getVerdictInfo(output);
    const VerdictIcon = verdict?.Icon || XCircle;
    const badgeClasses =
      verdict?.tone === 'emerald'
        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
        : verdict?.tone === 'amber'
          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-bold ${badgeClasses}`}>
            <VerdictIcon className="w-4 h-4" />
            <span>{verdict?.label}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            {!hasAnyError(output) && (
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {output.passedTestCases || 0} / {output.totalTestCases || 0} passed
              </span>
            )}
            {output.totalExecutionTime !== undefined && output.totalExecutionTime !== null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {output.totalExecutionTime} ms
              </span>
            )}
            {output.memoryUsage && (
              <span className="inline-flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                {output.memoryUsage} MB
              </span>
            )}
          </div>
        </div>

        {hasAnyError(output) ? (
          <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30">
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 mb-1.5">
              {verdict?.label}
            </p>
            <pre className="text-xs font-mono whitespace-pre-wrap break-words text-rose-800 dark:text-rose-200">
              {getFirstError(output)}
            </pre>
          </div>
        ) : (
          <>
            {output.testResults && output.testResults.some(test => !test.isPassed) && (
              <div className="space-y-2.5">
                {output.testResults.filter(test => !test.isPassed).map((test, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-rose-700 dark:text-rose-300">
                        Failed Case #{index + 1}
                      </span>
                      {test.executionTime !== undefined && (
                        <span className="text-rose-600 dark:text-rose-400">{test.executionTime} ms</span>
                      )}
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">Input</span>
                      <pre className="text-xs font-mono bg-white dark:bg-gray-950 p-2 rounded border border-slate-200 dark:border-gray-800 whitespace-pre-wrap break-words">
                        {typeof test.input === 'object' ? JSON.stringify(test.input, null, 2) : test.input}
                      </pre>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <span className="block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">Expected</span>
                        <pre className="text-xs font-mono bg-white dark:bg-gray-950 p-2 rounded border border-emerald-200 dark:border-emerald-900/50 whitespace-pre-wrap break-words text-emerald-800 dark:text-emerald-200">
                          {typeof test.output === 'object' ? JSON.stringify(test.output, null, 2) : test.output}
                        </pre>
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold text-rose-700 dark:text-rose-400 mb-0.5">Your Output</span>
                        <pre className="text-xs font-mono bg-white dark:bg-gray-950 p-2 rounded border border-rose-200 dark:border-rose-900/50 whitespace-pre-wrap break-words text-rose-800 dark:text-rose-200">
                          {typeof test.actualOutput === 'object' ? JSON.stringify(test.actualOutput, null, 2) : test.actualOutput || 'No output'}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {output.isFullyPassed && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>All sample test cases passed. Ready to submit!</span>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderConsoleHeader = (isDrawer = false) => (
    <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900 shrink-0">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setSelectedTabIndex(0);
            setConsoleCollapsed(false);
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            selectedTabIndex === 0
              ? 'bg-white dark:bg-gray-950 text-amber-600 dark:text-amber-400 shadow-2xs border border-slate-200 dark:border-gray-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <GrTest className="w-3.5 h-3.5" />
          <span>Test Cases</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedTabIndex(1);
            setConsoleCollapsed(false);
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
            selectedTabIndex === 1
              ? 'bg-white dark:bg-gray-950 text-amber-600 dark:text-amber-400 shadow-2xs border border-slate-200 dark:border-gray-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <HiOutlineCode className="w-3.5 h-3.5" />
          <span>Results</span>
          {output && (
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                output.isFullyPassed ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
          )}
        </button>
      </div>

      {isDrawer ? (
        <button
          type="button"
          onClick={() => setIsFullscreenConsoleOpen(false)}
          className="text-xs px-2 py-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded cursor-pointer"
        >
          ✕ Close
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setConsoleCollapsed(!consoleCollapsed)}
          className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded cursor-pointer"
          title={consoleCollapsed ? 'Expand console' : 'Collapse console'}
        >
          {consoleCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      )}
    </div>
  );

  // Mobile/Tablet dedicated section rendering (when Practice passes mobileSection)
  const isMobileSectionMode = Boolean(mobileSection) && !isFullScreen;
  const showEditorPane = !isMobileSectionMode || mobileSection === 'code';
  const showTestcasesOnly = isMobileSectionMode && mobileSection === 'testcases';
  const showResultsOnly = isMobileSectionMode && mobileSection === 'results';

  return (
    <>
      <div
        ref={compilerRootRef}
        className={`flex flex-col w-full bg-white dark:bg-gray-950 text-slate-800 dark:text-slate-100 ${
          isFullScreen
            ? "fixed inset-0 z-50 w-screen h-screen rounded-none border-none overflow-hidden"
            : "h-full overflow-hidden"
        }`}
      >
        {/* Editor Toolbar */}
        {showEditorPane && (
          <div className="flex flex-wrap justify-between items-center px-3 py-1.5 bg-slate-50 dark:bg-gray-900 gap-2 border-b border-slate-200 dark:border-gray-800 shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                aria-label="Select programming language"
                className="py-1 px-2.5 text-xs font-semibold rounded-md bg-white dark:bg-gray-950 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedTheme}
                onChange={(e) => {
                  setThemeOverridden(true);
                  setSelectedTheme(e.target.value);
                }}
                aria-label="Select editor theme"
                className={`py-1 px-2 text-xs rounded-md bg-white dark:bg-gray-950 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                  isFullScreen ? 'block' : 'hidden sm:block'
                }`}
              >
                {aceThemes.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedFont}
                onChange={(e) => setSelectedFont(Number(e.target.value))}
                aria-label="Select editor font size"
                className={`py-1 px-2 text-xs rounded-md bg-white dark:bg-gray-950 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                  isFullScreen ? 'block' : 'hidden md:block'
                }`}
              >
                {fontSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}px
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              {saveStatus !== 'idle' && (
                <span
                  className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                    saveStatus === 'saving'
                      ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                      : saveStatus === 'error'
                        ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
                        : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                  }`}
                >
                  {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'error' ? 'Local Draft' : 'Saved'}
                </span>
              )}

              <button
                type="button"
                onClick={handleResetToStarter}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-950 hover:bg-slate-100 dark:hover:bg-gray-800 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                title="Reset to starter code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setWrapEnabled(!wrapEnabled)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                  wrapEnabled
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/50'
                    : 'bg-white dark:bg-gray-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800'
                }`}
                title={wrapEnabled ? "Word wrap enabled" : "Word wrap disabled"}
              >
                <CgFormatLeft size={15} />
                <span className="hidden sm:inline">Wrap</span>
              </button>

              <button
                type="button"
                onClick={toggleFullScreen}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                  isFullScreen
                    ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600'
                    : 'border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-950 hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-700 dark:text-slate-300'
                }`}
                title={isFullScreen ? "Exit fullscreen (Esc)" : "Fullscreen editor"}
              >
                {isFullScreen ? <LuMinimize2 size={15} /> : <LuFullscreen size={15} />}
                <span className="hidden md:inline">{isFullScreen ? 'Exit' : 'Fullscreen'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Code Editor Surface */}
        {showEditorPane && (
          <div className="flex-1 w-full min-h-[260px] overflow-hidden relative" ref={containerRef}>
            <ErrorBoundary>
              {isEditorLoading ? (
                <div className="flex items-center justify-center h-full min-h-[260px]">
                  <Spinner size="md" className="text-amber-500" />
                </div>
              ) : (
                <AceEditor
                  onLoad={(editor) => setEditorInstance(editor)}
                  mode={selectedLang === "cpp" ? "c_cpp" : selectedLang}
                  theme={selectedTheme || "xcode"}
                  value={code || ""}
                  onChange={handleCodeChange}
                  fontSize={selectedFont}
                  width="100%"
                  height="100%"
                  wrapEnabled={wrapEnabled}
                  style={{
                    fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                  }}
                  setOptions={{
                    enableBasicAutocompletion: true,
                    enableLiveAutocompletion: true,
                    enableSnippets: true,
                    highlightActiveLine: true,
                    highlightGutterLine: true,
                    tabSize: 4,
                    useSoftTabs: true,
                    showPrintMargin: false,
                  }}
                />
              )}
            </ErrorBoundary>
          </div>
        )}

        {/* Mobile Dedicated Testcases / Results Views */}
        {showTestcasesOnly && (
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {renderTestCasesContent()}
          </div>
        )}
        {showResultsOnly && (
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {renderResultsContent()}
          </div>
        )}

        {/* Desktop Resizable Console (Test Cases + Results) */}
        {!isMobileSectionMode && !isFullScreen && (
          <div className="shrink-0 flex flex-col border-t border-slate-200 dark:border-gray-800">
            {!consoleCollapsed && (
              <div
                onMouseDown={() => setIsDraggingConsole(true)}
                className={`h-1.5 w-full cursor-row-resize bg-slate-100 dark:bg-gray-900 hover:bg-amber-500/70 transition-colors flex items-center justify-center ${
                  isDraggingConsole ? 'bg-amber-500' : ''
                }`}
                title="Drag to resize console"
              >
                <div className="w-8 h-0.5 rounded-full bg-slate-300 dark:bg-gray-600" />
              </div>
            )}
            {renderConsoleHeader(false)}
            {!consoleCollapsed && (
              <div
                style={{ height: `${consoleHeight}px` }}
                className="overflow-y-auto p-3 bg-white dark:bg-gray-950"
              >
                {selectedTabIndex === 0 ? renderTestCasesContent() : renderResultsContent()}
              </div>
            )}
          </div>
        )}

        {/* Fullscreen Docked Console Drawer */}
        {isFullScreen && isFullscreenConsoleOpen && (
          <div className="h-64 sm:h-72 border-t border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex flex-col shrink-0">
            {renderConsoleHeader(true)}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4">
              {selectedTabIndex === 0 ? renderTestCasesContent() : renderResultsContent()}
            </div>
          </div>
        )}

        {/* Bottom Action Bar (shown in Fullscreen or standalone usage; standard workspace uses center-top bar) */}
        {(isFullScreen || !actionsRef) && (
          <div className="flex items-center justify-between gap-2.5 px-3 py-2 bg-slate-50 dark:bg-gray-900 border-t border-slate-200 dark:border-gray-800 shrink-0">
            <div className="flex items-center gap-2">
              {isFullScreen && (
                <button
                  type="button"
                  onClick={() => setIsFullscreenConsoleOpen(!isFullscreenConsoleOpen)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-white dark:bg-gray-950 border border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-700 dark:text-gray-200 cursor-pointer"
                >
                  <span>Console &amp; Tests</span>
                  {isFullscreenConsoleOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleRun}
                disabled={loading}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-all cursor-pointer ${
                  loading
                    ? 'bg-slate-200 dark:bg-gray-800 text-slate-400 border-transparent cursor-not-allowed'
                    : 'bg-white dark:bg-gray-950 hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-800 dark:text-gray-100 border-slate-300 dark:border-gray-700'
                }`}
              >
                <Play className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 fill-current" />
                <span>{loading ? "Running..." : "Run"}</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition-all cursor-pointer ${
                  loading
                    ? 'bg-amber-400/60 text-white cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-600 text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{loading ? "Submitting..." : "Submit"}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <SubmissionReportModal
        isOpen={isOpen}
        onClose={onClose}
        output={output}
        loading={loading}
        onSubmitAgain={handleSubmit}
      />
    </>
  );
}

export default Compiler;
