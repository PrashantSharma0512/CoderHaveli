'use client';

import React from "react";
import { FiExternalLink } from "react-icons/fi";
import { Link } from "react-router";

const TutorialCard = ({
  title,
  description,
  image,
  duration,
  category,
  _id
}) => {
  const tutorialUrl = `/tutorial-page?id=${_id}&type=tutorial`;
  const categoryName = typeof category === 'string' ? category : category?.name;
  const formattedDuration =
    duration && /^\d+$/.test(String(duration).trim()) ? `${duration} mins` : duration;

  return (
    <Link to={tutorialUrl} className="block w-full h-full">
      <div className="relative h-full border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md dark:shadow-none hover:border-amber-400 dark:hover:border-indigo-500/60 bg-white dark:bg-gray-900 group cursor-pointer flex flex-col transition-all duration-200">
        
        {/* Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-gray-950 flex-shrink-0">
          {image?.url && (
            <img
              src={image.url}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          )}

          {categoryName && (
            <span className="absolute top-2.5 left-2.5 bg-amber-500 dark:bg-indigo-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm truncate max-w-[85%]">
              {categoryName}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex flex-col flex-grow">
          <div className="flex-grow">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 min-h-[3rem] sm:min-h-[3.5rem] leading-snug">
              {title}
            </h2>

            <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm line-clamp-3 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Meta + Action pinned to bottom */}
          <div className="mt-auto pt-4">
            {formattedDuration && (
              <div className="mb-3 text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center">
                <svg
                  className="w-4 h-4 mr-1.5 text-amber-500 dark:text-indigo-400 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>{formattedDuration}</span>
              </div>
            )}

            <button
              type="button"
              className="w-full flex items-center justify-center px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 text-white font-bold rounded-xl transition-all duration-200 text-xs sm:text-sm shadow-sm shadow-amber-500/20 dark:shadow-indigo-600/30 cursor-pointer"
            >
              Learn More
              <FiExternalLink className="ml-2" size={14} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TutorialCard;
