'use client';

import React from 'react';
import { useLogout } from '../utils/logout';
import { FaSignOutAlt } from 'react-icons/fa';

function Logout({ className, onClick, children, ...props }) {
  const logout = useLogout();

  const handleClick = async (e) => {
    if (onClick) {
      onClick(e);
    }
    await logout();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={
        className ||
        'flex items-center cursor-pointer gap-2 px-4 py-2 rounded-lg bg-amber-100 dark:bg-gray-800 text-amber-600 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-gray-700 transition-colors duration-200'
      }
      aria-label="Logout"
      {...props}
    >
      {children || (
        <>
          <FaSignOutAlt className="w-4 h-4" />
          <span>Logout</span>
        </>
      )}
    </button>
  );
}

export default Logout;