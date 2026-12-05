'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Flame,
  Trophy,
  Code2,
  Cpu,
  Layers,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Terminal,
} from 'lucide-react';
import InteractiveHero from '@/components/home/InteractiveHero';
import TutorialCard from '@/components/cards/TutorialCard';
import TestimonialSection from '@/components/cards/Testomonial';
import FAQSection from '@/components/utils/FAQ';
import axiosInstance from '@/components/helper/axiosInstance';
import { useSelector } from 'react-redux';
import AajKaSawalCard from '@/components/practice/AajKaSawalCard';

const faqs = [
  {
    question: 'What is CoderHaveli?',
    answer:
      'CoderHaveli is a free developer learning and competitive coding platform featuring structured System Design & Web tutorials, interactive quizzes, daily DSA challenges (Code Tapasya), and live coding contests.',
  },
  {
    question: 'Are all courses and tutorials on CoderHaveli free?',
    answer:
      'Yes! All tutorials, System Design masterclasses, architecture diagrams, end-of-topic quizzes, and DSA practice problems are 100% free for every developer.',
  },
  {
    question: 'What technologies and topics are covered?',
    answer:
      'We cover System Design & Distributed Architecture (FAANG case studies, caching, sharding, Kafka, CAP theorem), Data Structures & Algorithms (DSA), React Hooks, JavaScript, Python, C++, and Java.',
  },
  {
    question: 'How can I participate in live coding contests?',
    answer:
      'You can register for scheduled contests or weekly sprints directly on the Contests page and climb the global Tapasya Leaderboard.',
  },
  {
    question: 'How do quizzes and diagrams work in tutorials?',
    answer:
      'Every topic in our System Design and video tutorials includes interactive architecture diagrams, flowcharts, code blocks, and an end-of-topic quiz with detailed explanations.',
  },
];

const platformHighlights = [
  {
    label: 'DSA Problems',
    value: '2,800+',
    sub: 'Curated coding challenges with editorials',
    icon: Code2,
    href: '/practice',
  },
  {
    label: 'System Design',
    value: '20+ Lessons',
    sub: 'FAANG case studies, diagrams & 88+ quizzes',
    icon: Layers,
    href: '/tutorial',
  },
  {
    label: 'Coding Contests',
    value: 'Weekly Live',
    sub: 'Compete in real-time arenas & rankings',
    icon: Trophy,
    href: '/contests',
  },
  {
    label: 'Access Model',
    value: '100% Free',
    sub: 'No paywalls—learn & practice freely',
    icon: CheckCircle2,
    href: '/tutorial',
  },
];

const learningTracks = [
  {
    title: 'System Design & Architecture',
    tag: 'Interview Ready',
    description:
      'Master load balancing, caching, sharding, Kafka, and 8 real-world FAANG case studies with architecture diagrams and quizzes.',
    topics: ['Back-of-Envelope Math', 'CAP & Sagas', 'Twitter, Uber & BookMyShow'],
    href: '/tutorial',
    cta: 'Start System Design',
    icon: Cpu,
  },
  {
    title: 'Data Structures & Algorithms',
    tag: 'Daily Practice',
    description:
      'Sharpen problem-solving across arrays, trees, graphs, and dynamic programming with multi-language code execution.',
    topics: ['Code Tapasya Streak', 'Curated Editorials', 'JS / Python / C++ / Java'],
    href: '/practice',
    cta: 'Solve Problems',
    icon: Terminal,
  },
  {
    title: 'Live Coding Contests',
    tag: 'Compete',
    description:
      'Test your speed and accuracy under real interview pressure in timed coding contests and climb the global leaderboard.',
    topics: ['Timed Arenas', 'Live Scoreboard', 'Global Tapasya Ranks'],
    href: '/contests',
    cta: 'Explore Contests',
    icon: Trophy,
  },
  {
    title: 'Frontend & React Mastery',
    tag: 'Interactive',
    description:
      'Build modern React applications with Hooks, state management patterns, and end-of-topic knowledge checks.',
    topics: ['useState & useEffect', 'Custom Hooks', 'Topic Quizzes'],
    href: '/tutorial',
    cta: 'Browse Tutorials',
    icon: BookOpen,
  },
];

interface HomeClientProps {
  initialCourses?: any[];
  initialTutorials?: any[];
  initialCarousel?: string[];
}

export default function HomeClient({
  initialTutorials = [],
}: HomeClientProps) {
  const [cards, setCards] = useState<any[]>(initialTutorials);
  const [visibleCount, setVisibleCount] = useState(6);
  const userId = useSelector((state: any) => state?.login?.userId);

  useEffect(() => {
    if (cards.length === 0) {
      const fetchTutorials = async () => {
        try {
          const cardResponse = await axiosInstance.get(`/api/get-tutorial?userId=${userId || ''}`);
          if (cardResponse?.data) {
            setCards(cardResponse.data);
          }
        } catch (err) {
          console.error('Client tutorial sync failed:', err);
        }
      };
      fetchTutorials();
    }
  }, [userId, cards.length]);

  return (
    <div className="bg-white text-gray-800 dark:bg-gray-950 dark:text-gray-100 min-h-screen">
      {/* 3D Interactive Hero */}
      <InteractiveHero />

      {/* Platform Highlights Strip */}
      <section className="relative -mt-6 z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {platformHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="group bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 hover:border-amber-400 dark:hover:border-indigo-500/60 rounded-2xl p-4 sm:p-5 shadow-sm transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-indigo-400">
                    {item.label}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-amber-100/80 dark:bg-indigo-950/80 border border-amber-200 dark:border-indigo-800/50 flex items-center justify-center text-amber-600 dark:text-indigo-400">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
                  {item.value}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
                  {item.sub}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Aaj Ka Sawal & Code Tapasya Daily Tracker */}
      <section className="relative py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <Flame className="w-5 h-5 fill-amber-500 text-amber-600 dark:fill-indigo-400 dark:text-indigo-400" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-indigo-400">
                Daily Coding Challenge
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white">
              Problem of the Day •{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-amber-600 dark:from-indigo-400 dark:to-violet-400">
                Code Tapasya
              </span>
            </h2>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-2xl mt-1">
              Build an unstoppable coding habit. Solve today&apos;s challenge and maintain your streak.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-700 font-bold text-sm transition-all shrink-0"
            >
              <Trophy className="w-4 h-4 text-amber-600 dark:text-indigo-400" />
              <span>Tapasya Ranks</span>
            </Link>
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 text-white font-bold text-sm shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition-all group shrink-0"
            >
              <span>Explore Practice &amp; Calendar</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
        <AajKaSawalCard userId={userId} />
      </section>

      {/* Free Courses & Tutorials Section */}
      <section className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-gray-100 dark:border-gray-900">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700 rounded-full mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            100% Free Interactive Learning
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
            Master{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-amber-600 dark:from-indigo-400 dark:to-violet-400">
              System Design &amp; Code
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            In-depth tutorials, architecture diagrams, production code snippets, and end-of-topic quizzes—completely free.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10 items-stretch">
          {cards.slice(0, visibleCount).map((card, index) => (
            <div key={card._id || index} className="group h-full">
              <TutorialCard {...card} />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {visibleCount < cards.length && (
            <button
              onClick={() => setVisibleCount((prev) => prev + 4)}
              className="inline-flex items-center px-6 py-3 font-bold text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 rounded-xl shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              Show More Tutorials
            </button>
          )}
          <Link
            href="/tutorial"
            className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-900 dark:hover:bg-gray-800 dark:text-gray-100 dark:border-gray-700 transition"
          >
            <span>Browse Full Library</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Developer Learning Tracks Section */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-amber-50/40 dark:bg-gray-900/70 border border-amber-200/80 dark:border-gray-800 rounded-3xl max-w-7xl mx-auto my-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/50 rounded-full mb-4">
            Structured Roadmaps
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
            Choose Your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-amber-600 dark:from-indigo-400 dark:to-violet-400">
              Engineering Track
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Follow a focused path from fundamentals to FAANG interview readiness—every resource is open and free.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {learningTracks.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.title}
                className="bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-amber-400 dark:hover:border-indigo-500/60 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-indigo-950/80 border border-amber-300 dark:border-indigo-700/50 flex items-center justify-center text-amber-700 dark:text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-700/50">
                      {track.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {track.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                    {track.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {track.topics.map((topic) => (
                      <span
                        key={topic}
                        className="text-xs font-medium px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={track.href}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition"
                >
                  <span>{track.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <FAQSection faqs={faqs} heading={true} />
      <TestimonialSection />
    </div>
  );
}
