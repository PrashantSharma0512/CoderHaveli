import React, { useCallback, useEffect, useState } from 'react';
import axiosInstance from '@/components/helper/axiosInstance';
import {
  Cpu,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
  Cloud,
  GitBranch,
} from 'lucide-react';

const MODES = [
  {
    id: 'hybrid',
    title: 'Hybrid (Recommended)',
    desc: 'Uses OnlineCompiler.io first for fast, zero-cold-start execution and automatically falls back to your self-hosted Code_Compiler on 429 rate limits or errors.',
    icon: GitBranch,
  },
  {
    id: 'onlinecompiler',
    title: 'OnlineCompiler.io Only',
    desc: 'Routes all code execution directly to OnlineCompiler.io (up to 100,000 runs/month free, max 4 concurrent runs).',
    icon: Cloud,
  },
  {
    id: 'self_hosted',
    title: 'Self-Hosted Code_Compiler Only',
    desc: 'Routes all code execution to your own COMPILER service URL without calling OnlineCompiler.io.',
    icon: Server,
  },
];

const CompilerSettingsContent = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState('hybrid');
  const [fallbackEnabled, setFallbackEnabled] = useState(true);
  const [providers, setProviders] = useState({
    onlineCompilerConfigured: false,
    selfHostedConfigured: false,
  });
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/admin/compiler-config');
      const d = res.data?.data;
      if (d) {
        setMode(d.mode || 'hybrid');
        setFallbackEnabled(d.fallbackEnabled !== false);
        setProviders(d.providers || { onlineCompilerConfigured: false, selfHostedConfigured: false });
      }
    } catch (err) {
      showFeedback('error', err?.response?.data?.message || 'Failed to load compiler configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSave = async (nextMode = mode, nextFallback = fallbackEnabled) => {
    setSaving(true);
    try {
      const res = await axiosInstance.put('/api/admin/compiler-config', {
        mode: nextMode,
        fallbackEnabled: nextFallback,
      });
      const d = res.data?.data;
      if (d) {
        setMode(d.mode);
        setFallbackEnabled(d.fallbackEnabled);
        setProviders(d.providers || providers);
      }
      showFeedback('success', 'Compiler service updated successfully');
    } catch (err) {
      showFeedback('error', err?.response?.data?.message || 'Failed to update compiler service');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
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
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Compiler Service</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Switch between Hybrid (OnlineCompiler.io + Fallback), OnlineCompiler.io, or Self-Hosted Code_Compiler.
            </p>
          </div>
        </div>

        <button
          onClick={fetchConfig}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Environment Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              OnlineCompiler.io API Key
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Env: <code>ONLINE_COMPILER_API_KEY</code>
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              providers.onlineCompilerConfigured
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
            }`}
          >
            {providers.onlineCompilerConfigured ? 'Configured' : 'Not Set'}
          </span>
        </div>

        <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Self-Hosted Compiler
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Env: <code>COMPILER</code>
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              providers.selfHostedConfigured
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
            }`}
          >
            {providers.selfHostedConfigured ? 'Configured' : 'Not Set'}
          </span>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="space-y-3">
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={loading || saving}
              onClick={() => {
                setMode(item.id);
                handleSave(item.id, fallbackEnabled);
              }}
              className={`w-full text-left rounded-2xl p-4 border transition-all flex items-start gap-4 ${
                active
                  ? 'bg-amber-50/70 dark:bg-indigo-950/40 border-amber-400 dark:border-indigo-500 shadow-xs'
                  : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-amber-300 dark:hover:border-indigo-700'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-amber-500 dark:bg-indigo-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">{item.title}</h3>
                  {active && (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500 dark:bg-indigo-600 text-white">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fallback Toggle for Hybrid */}
      {mode === 'hybrid' && (
        <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Automatic Fallback to Self-Hosted Compiler
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              When enabled, HTTP 429 / quota / 5xx errors from OnlineCompiler.io automatically fall back to your own compiler.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const next = !fallbackEnabled;
              setFallbackEnabled(next);
              handleSave(mode, next);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              fallbackEnabled
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {fallbackEnabled ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      )}
    </div>
  );
};

export default CompilerSettingsContent;

