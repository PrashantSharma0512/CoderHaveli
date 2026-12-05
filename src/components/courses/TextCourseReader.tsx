'use client';

import React, { useState } from 'react';
import {
  FiBookOpen,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiLayers,
  FiGitCommit,
  FiArrowRight,
  FiArrowDown,
  FiInfo,
  FiCode,
} from 'react-icons/fi';
import type {
  TextBasedCourse,
  TopicDiagram,
  DiagramNode,
} from '@/lib/courses/textCoursesData';
import TopicQuiz from './TopicQuiz';

interface TextCourseReaderProps {
  course: TextBasedCourse;
  initialTopicIndex?: number;
  onBackToOverview?: () => void;
}

const variantClasses: Record<NonNullable<DiagramNode['variant']>, string> = {
  primary:
    'bg-amber-50 border-amber-300 text-amber-950 dark:bg-indigo-950/70 dark:border-indigo-500/60 dark:text-indigo-100',
  secondary:
    'bg-gray-50 border-gray-300 text-gray-900 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100',
  accent:
    'bg-amber-100 border-amber-400 text-amber-950 dark:bg-indigo-600/30 dark:border-indigo-400 dark:text-white',
  success:
    'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-600/60 dark:text-emerald-100',
  warning:
    'bg-rose-50 border-rose-300 text-rose-950 dark:bg-rose-950/60 dark:border-rose-600/60 dark:text-rose-100',
};

function DiagramCard({ diagram }: { diagram: TopicDiagram }) {
  return (
    <div className="my-6 rounded-2xl border border-amber-200/80 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/80 p-5 sm:p-6">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/50">
          {diagram.type === 'flowchart' ? (
            <>
              <FiGitCommit className="mr-1" /> Flowchart
            </>
          ) : (
            <>
              <FiLayers className="mr-1" /> Architecture Diagram
            </>
          )}
        </span>
        <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
          {diagram.title}
        </h4>
      </div>

      {/* Flowchart Rendering */}
      {diagram.type === 'flowchart' && diagram.nodes && (
        <div className="flex flex-col md:flex-row flex-wrap items-center justify-center gap-2 sm:gap-3 py-3">
          {diagram.nodes.map((node, idx) => (
            <React.Fragment key={node.id}>
              <div
                className={`px-4 py-3 rounded-xl border-2 text-center min-w-[140px] max-w-[200px] shadow-xs ${
                  variantClasses[node.variant || 'secondary']
                }`}
              >
                <div className="text-xs sm:text-sm font-bold leading-tight">{node.label}</div>
                {node.sublabel && (
                  <div className="text-[11px] opacity-80 mt-1 leading-tight">{node.sublabel}</div>
                )}
              </div>
              {idx < diagram.nodes!.length - 1 && (
                <div className="text-amber-500 dark:text-indigo-400 flex items-center justify-center">
                  <FiArrowRight className="hidden md:block w-5 h-5" />
                  <FiArrowDown className="md:hidden w-5 h-5" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Layered Architecture Rendering */}
      {diagram.type === 'architecture' && diagram.layers && (
        <div className="space-y-3 py-2">
          {diagram.layers.map((layer, lIdx) => (
            <React.Fragment key={layer.layerName}>
              <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/80 dark:bg-gray-900/70 p-3.5 sm:p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5">
                  {layer.layerName}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {layer.items.map((item) => (
                    <div
                      key={item.id}
                      className={`px-3.5 py-2.5 rounded-xl border-2 text-center ${
                        variantClasses[item.variant || 'secondary']
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{item.label}</div>
                      {item.sublabel && (
                        <div className="text-[11px] opacity-80 mt-0.5">{item.sublabel}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {lIdx < diagram.layers!.length - 1 && (
                <div className="flex justify-center text-amber-500 dark:text-indigo-400">
                  <FiArrowDown className="w-5 h-5" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {diagram.caption && (
        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center italic">
          {diagram.caption}
        </p>
      )}
    </div>
  );
}

export default function TextCourseReader({
  course,
  initialTopicIndex = 0,
  onBackToOverview,
}: TextCourseReaderProps) {
  const [activeIndex, setActiveIndex] = useState(
    Math.min(Math.max(0, initialTopicIndex), Math.max(0, course.lessons.length - 1))
  );
  const [completedTopics, setCompletedTopics] = useState<number[]>([]);

  const activeTopic = course.lessons[activeIndex];
  const isCompleted = completedTopics.includes(activeIndex);

  const toggleComplete = (idx: number) => {
    setCompletedTopics((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleSelectTopic = (idx: number) => {
    setActiveIndex(idx);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!activeTopic) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {onBackToOverview && (
              <button
                type="button"
                onClick={onBackToOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-700 transition cursor-pointer"
              >
                <FiChevronLeft className="w-4 h-4" />
                Course Overview
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/50">
                  <FiBookOpen className="mr-1 w-3 h-3" />
                  Detailed Course • Diagrams &amp; Quiz
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {completedTopics.length} / {course.lessons.length} Topics Completed
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white mt-1">
                {course.title}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleComplete(activeIndex)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              isCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-700'
            }`}
          >
            <FiCheck className="w-4 h-4" />
            {isCompleted ? 'Topic Completed' : 'Mark Topic Complete'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Sidebar: Topics List */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 rounded-2xl p-4 shadow-sm lg:sticky lg:top-20">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 px-1">
              Course Topics ({course.lessons.length})
            </h2>
            <div className="space-y-2">
              {course.lessons.map((topic, idx) => {
                const isActive = idx === activeIndex;
                const topicDone = completedTopics.includes(idx);
                return (
                  <button
                    key={topic._id}
                    type="button"
                    onClick={() => handleSelectTopic(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                      isActive
                        ? 'bg-amber-100/70 border-amber-400 text-amber-950 dark:bg-indigo-600/20 dark:border-indigo-500/50 dark:text-white'
                        : 'bg-transparent border-transparent hover:bg-gray-50 dark:hover:bg-gray-800/60 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                        topicDone
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                          : isActive
                          ? 'bg-amber-500 text-white dark:bg-indigo-500'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {topicDone ? <FiCheck className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-semibold leading-snug">
                        {topic.title}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center">
                          <FiClock className="mr-1 w-3 h-3" />
                          {topic.duration} min read
                        </span>
                        {topic.quiz && topic.quiz.length > 0 && (
                          <span>• {topic.quiz.length} Qs Quiz</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Reading Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            <article className="bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              {/* Topic Header */}
              <div className="border-b border-gray-200 dark:border-gray-800 pb-5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-indigo-400 mb-2">
                  <span>
                    Topic {activeIndex + 1} of {course.lessons.length}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center">
                    <FiClock className="mr-1" /> {activeTopic.duration} min read
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight">
                  {activeTopic.title}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
                  {activeTopic.description}
                </p>
              </div>

              {/* Detailed Sections */}
              {activeTopic.sections && activeTopic.sections.length > 0 && (
              <div className="space-y-8">
                {activeTopic.sections.map((section, sIdx) => (
                  <section key={sIdx} className="space-y-3">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                      {section.heading}
                    </h3>

                    {section.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed"
                      >
                        {p}
                      </p>
                    ))}

                    {section.bulletPoints && section.bulletPoints.length > 0 && (
                      <ul className="space-y-2 pl-1 pt-1">
                        {section.bulletPoints.map((bp, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed"
                          >
                            <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-indigo-400 mt-2 flex-shrink-0" />
                            <span>{bp}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.codeBlock && (
                      <div className="mt-4 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-950 text-gray-100">
                        <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800 text-xs text-gray-400">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <FiCode className="text-amber-400 dark:text-indigo-400" />
                            {section.codeBlock.title || section.codeBlock.language}
                          </span>
                          <span className="uppercase text-[10px] tracking-wider">
                            {section.codeBlock.language}
                          </span>
                        </div>
                        <pre className="p-4 text-xs sm:text-sm overflow-x-auto leading-relaxed font-mono">
                          <code>{section.codeBlock.code}</code>
                        </pre>
                      </div>
                    )}

                    {section.callout && (
                      <div className="mt-4 p-4 rounded-xl bg-amber-50/70 dark:bg-indigo-950/30 border border-amber-200 dark:border-indigo-800/60 flex items-start gap-3">
                        <FiInfo className="w-5 h-5 text-amber-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-amber-900 dark:text-indigo-200">
                            {section.callout.title}
                          </div>
                          <p className="text-xs sm:text-sm text-amber-800 dark:text-indigo-300 mt-1 leading-relaxed">
                            {section.callout.body}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>
                ))}
              </div>
              )}

              {/* Diagrams & Flowcharts */}
              {activeTopic.diagrams && activeTopic.diagrams.length > 0 && (
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    Architecture Diagrams &amp; Flowcharts
                  </h3>
                  {activeTopic.diagrams.map((diagram, dIdx) => (
                    <DiagramCard key={dIdx} diagram={diagram} />
                  ))}
                </div>
              )}
            </article>

            {/* End-of-Topic Quiz */}
            {activeTopic.quiz && activeTopic.quiz.length > 0 && (
              <TopicQuiz
                questions={activeTopic.quiz}
                topicTitle={activeTopic.title}
                onQuizComplete={(score, total) => {
                  if (score === total && !isCompleted) {
                    setCompletedTopics((prev) => [...prev, activeIndex]);
                  }
                }}
              />
            )}

            {/* Topic Navigation Footer */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => handleSelectTopic(activeIndex - 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:border-amber-400 dark:hover:border-indigo-500 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FiChevronLeft className="w-4 h-4" />
                Previous Topic
              </button>

              <button
                type="button"
                disabled={activeIndex >= course.lessons.length - 1}
                onClick={() => handleSelectTopic(activeIndex + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next Topic
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

