'use client';

import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiHelpCircle, FiRotateCcw, FiAward } from 'react-icons/fi';
import type { QuizQuestion } from '@/lib/courses/textCoursesData';

interface TopicQuizProps {
  questions: QuizQuestion[];
  topicTitle?: string;
  onQuizComplete?: (score: number, total: number) => void;
}

export default function TopicQuiz({ questions, topicTitle, onQuizComplete }: TopicQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset quiz state when switching topics/lessons
  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
  }, [topicTitle, questions]);

  if (!questions || questions.length === 0) {
    return null;
  }

  const getQKey = (q: QuizQuestion & { _id?: string }, idx: number) =>
    String(q._id || q.id || idx);

  const handleSelect = (qKey: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qKey]: optionIdx }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const score = questions.reduce(
      (acc, q, idx) => acc + (selectedAnswers[getQKey(q as any, idx)] === q.correctIndex ? 1 : 0),
      0
    );
    onQuizComplete?.(score, questions.length);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = answeredCount === questions.length;
  const score = questions.reduce(
    (acc, q, idx) => acc + (selectedAnswers[getQKey(q as any, idx)] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div className="bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-indigo-950/80 border border-amber-300 dark:border-indigo-700/50 flex items-center justify-center text-amber-700 dark:text-indigo-400">
            <FiHelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              End-of-Topic Quiz
            </h3>
            {topicTitle && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Test your understanding of: <span className="font-semibold text-gray-700 dark:text-gray-300">{topicTitle}</span>
              </p>
            )}
          </div>
        </div>

        {submitted && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700">
            <FiAward className="w-4 h-4" />
            Score: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
          </div>
        )}
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const qKey = getQKey(q as any, qIdx);
          const selected = selectedAnswers[qKey];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qKey}
              className="p-4 sm:p-5 rounded-xl bg-amber-50/40 dark:bg-gray-950/60 border border-gray-200 dark:border-gray-800 space-y-3"
            >
              <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white">
                <span className="text-amber-600 dark:text-indigo-400 font-bold mr-2">
                  Q{qIdx + 1}.
                </span>
                {q.question}
              </p>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let optionClasses =
                    'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 hover:border-amber-400 dark:hover:border-indigo-500';

                  if (submitted) {
                    if (isRightOption) {
                      optionClasses =
                        'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200';
                    } else if (isSelected && !isRightOption) {
                      optionClasses =
                        'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-200';
                    } else {
                      optionClasses =
                        'border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 opacity-75';
                    }
                  } else if (isSelected) {
                    optionClasses =
                      'border-amber-500 bg-amber-100/70 text-amber-950 dark:border-indigo-500 dark:bg-indigo-600/20 dark:text-white font-medium';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(qKey, optIdx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${optionClasses}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full border border-current/30 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </span>

                      {submitted && isRightOption && (
                        <FiCheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      )}
                      {submitted && isSelected && !isRightOption && (
                        <FiXCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 p-3 rounded-lg text-xs leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-200'
                  }`}
                >
                  <span className="font-bold">Explanation: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {answeredCount} of {questions.length} answered
        </span>

        <div className="flex items-center gap-3">
          {submitted ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-700 transition cursor-pointer"
            >
              <FiRotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Check Answers
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

