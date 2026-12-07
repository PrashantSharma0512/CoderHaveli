import React, { useEffect, useState } from 'react';
import Search from '../utils/Search';
import { IoMdNotificationsOutline } from "react-icons/io";
import { RiAccountCircleLine, RiMenu3Fill } from "react-icons/ri";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, useDisclosure } from '@chakra-ui/react';
import { Link, NavLink, useNavigate } from 'react-router';
import ServerStarter from '../helper/ServerStarter';
import Logout from '../auth/Logout';
import { FaUser, FaSignOutAlt, FaLaptopCode, FaShoppingCart } from "react-icons/fa";
import HaveliCoinIcon from "../common/HaveliCoinIcon";
import { useDispatch, useSelector } from 'react-redux';
import axiosInstance from '../helper/axiosInstance';
import { userAvatar, userDetails } from '../../store/slice/authSlice';

const Header = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const { isAuthenticated, userId, role } = useSelector((state) => state?.login);
  const dispatch = useDispatch()
  const navigate = useNavigate();

  // Mock user data - replace with your actual user data
  const [user, setUser] = useState({
    name: "John Doe",
    email: "john@example.com",
    avatar: "https://th.bing.com/th/id/OIP.18ygnwZ7ZIBpWdtoy6cG1QHaHk?o=7rm=3&rs=1&pid=ImgDetMain&cb=idpwebpc2" // null if no avatar
  });
  const [cartCount, setCartCount] = useState(0);
  const [haveliCoins, setHaveliCoins] = useState(0);

  const navItems = [
    { name: 'Home', slug: '/' },
    { name: 'Tutorial', slug: '/tutorial' },
    { name: 'Practice', slug: '/practice' },
    { name: 'Contest', slug: '/contest' },
  ];

  const toggleAccountMenu = () => {
    setShowAccountMenu(!showAccountMenu);
  };

  useEffect(() => {
    const fetchUser = async () => {
      const response = await axiosInstance.get(`/api/get-profile?id=${userId}`)
      setUser(response.data.user)
      setHaveliCoins(response.data.user?.haveliCoins ?? 0)
      dispatch(userDetails(response.data.user))
      dispatch(userAvatar(response.data.user.avatar))
    }
    const fetchCartCount = async () => {
      try {
        const response = await axiosInstance.get(`/api/cart/user-cart-count?id=${userId}`);
        setCartCount(response.data.count);
      } catch (error) {
        console.error("Error fetching cart count:", error);
      }
    };
    const fetchCoins = async () => {
      try {
        const res = await axiosInstance.get('/api/daily/coins');
        if (res.data?.success && res.data?.data) {
          setHaveliCoins(res.data.data.haveliCoins ?? 0);
        }
      } catch (err) {
        // fallback to profile value
      }
    };
    if (userId) {
      fetchUser();
      fetchCartCount();
      fetchCoins();
    }

    const handleCoinsUpdated = (e) => {
      if (e?.detail?.balance !== undefined && e?.detail?.balance !== null) {
        setHaveliCoins(e.detail.balance);
      } else if (userId) {
        fetchCoins();
      }
    };
    window.addEventListener('haveli-coins-updated', handleCoinsUpdated);
    return () => window.removeEventListener('haveli-coins-updated', handleCoinsUpdated);
  }, [userId])

  return (
    <>
      <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-xs dark:shadow-none">
        <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo - Centered on mobile */}
          <Link
            to="/"
            className="flex items-center max-md:mx-auto"
            aria-label="CoderHaveli Home"
          >
            <img
              src="/coderhaveli-logo.png"
              alt="CoderHaveli"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          {/* Server Restarter */}
          <ServerStarter />

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <ul className="flex space-x-6">
              {navItems.map((item) => (
                <li key={item.name}>
                  <NavLink
                    to={item.slug}
                    className={({ isActive }) =>
                      `text-lg font-medium transition-colors duration-200
     ${isActive
                        ? "text-amber-600 dark:text-amber-400 font-semibold"
                        : "text-gray-700 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Desktop Right Side Items */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              className="text-gray-700 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors duration-200 relative"
              aria-label="Notifications"
            >
              <IoMdNotificationsOutline size={26} />
            </button>

            {isAuthenticated && (
              <Link
                to="/profile#coins"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 text-xs font-bold hover:scale-105 transition-transform shadow-xs"
                title="Your Haveli Coins Wallet"
              >
                <HaveliCoinIcon size={18} />
                <span>{haveliCoins}</span>
              </Link>
            )}

            <div className="flex items-center space-x-4 " onClick={() => navigate('/addtocart')}>
              <button className="p-2 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 relative cursor-pointer">
                <FaShoppingCart className="text-lg" />
                <span className="absolute -top-1 -right-1 bg-amber-500 dark:bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            </div>

            {/* Account Button with Dropdown */}
            {
              isAuthenticated ?
                <div className="relative">
                  <button
                    onClick={toggleAccountMenu}
                    className="flex items-center text-gray-700 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors duration-200"
                    aria-label="Account"
                  >
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt="User profile"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <RiAccountCircleLine size={30} />
                    )}
                  </button>

                  {/* Account Dropdown Menu */}
                  {showAccountMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl z-50 border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-200 origin-top-right">
                      {/* User Profile Section */}
                      {user && (
                        <div className="px-4 py-3 bg-gradient-to-r from-amber-50/50 to-amber-100/30 dark:from-gray-700 dark:to-gray-800 border-b border-gray-100 dark:border-gray-700">
                          <div className="flex items-center">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-9 h-9 rounded-full object-cover mr-3 border-2 border-amber-200 dark:border-gray-600"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-gray-700 flex items-center justify-center mr-3 border-2 border-amber-200 dark:border-gray-600">
                                <RiAccountCircleLine className="text-amber-500 dark:text-gray-400 text-xl" />
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate max-w-[160px]">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[160px]">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Menu Items */}
                      <div className="py-1">
                        <Link
                          to="/profile"
                          className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700/80 transition-colors"
                          onClick={() => setShowAccountMenu(false)}
                        >
                          <div className="p-1.5 mr-2 rounded-md bg-amber-100/50 dark:bg-gray-700">
                            <FaUser className="text-amber-600 dark:text-amber-400 text-xs" />
                          </div>
                          <span>Profile</span>
                          <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">↗</span>
                        </Link>

                        <div className="border-t border-gray-100 dark:border-gray-700 mx-3 my-1"></div>
                        <Link
                          to="/mycourse"
                          className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700/80 transition-colors"
                          onClick={() => setShowAccountMenu(false)}
                        >
                          <div className="p-1.5 mr-2 rounded-md bg-amber-100/50 dark:bg-gray-700">
                            <FaLaptopCode className="text-amber-600 dark:text-amber-400 text-xs" />
                          </div>
                          <span>My Course</span>
                          <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">↗</span>
                        </Link>

                        {(role === 'college_admin' || role === 'admin') && (
                          <>
                            <div className="border-t border-gray-100 dark:border-gray-700 mx-3 my-1"></div>
                            <Link
                              to="/college-admin"
                              className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700/80 transition-colors"
                              onClick={() => setShowAccountMenu(false)}
                            >
                              <div className="p-1.5 mr-2 rounded-md bg-amber-100/50 dark:bg-gray-700">
                                <svg className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                </svg>
                              </div>
                              <span>College Portal</span>
                              <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">↗</span>
                            </Link>
                          </>
                        )}

                        <div className="border-t border-gray-100 dark:border-gray-700 mx-3 my-1"></div>

                        <Logout
                          className="flex items-center w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700/80 transition-colors"
                          onClick={() => setShowAccountMenu(false)}
                        >
                          <div className="p-1.5 mr-2 rounded-md bg-amber-100/50 dark:bg-gray-700">
                            <FaSignOutAlt className="text-amber-600 dark:text-amber-400 text-xs" />
                          </div>
                          <span>Logout</span>
                        </Logout>
                      </div>
                    </div>
                  )}
                </div>
                :
                <div className="relative">
                  <button
                    onClick={toggleAccountMenu}
                    className="flex items-center text-gray-700 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors duration-200"
                    aria-label="Account"
                  >
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt="User profile"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <RiAccountCircleLine size={30} />
                    )}
                  </button>

                  {/* Account Dropdown Menu */}
                  {showAccountMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl py-1 z-50 border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-200 origin-top-right">
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-amber-50/30 dark:bg-gray-700/50">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Welcome to CoderHaveli</p>
                        <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">Sign in to continue</p>
                      </div>

                      <Link
                        to="/login"
                        className="flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setShowAccountMenu(false)}
                      >
                        <FaUser className="mr-3 text-amber-500 dark:text-amber-400" />
                        <div>
                          <p className="font-medium">Login</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Access your account</p>
                        </div>
                      </Link>

                      <div className="border-t border-gray-100 dark:border-gray-700">
                        <Link
                          to="/register"
                          className="flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-700 transition-colors"
                          onClick={() => setShowAccountMenu(false)}
                        >
                          <svg className="mr-3 text-amber-500 dark:text-amber-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                          </svg>
                          <div>
                            <p className="font-medium">Register</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Create new account</p>
                          </div>
                        </Link>
                      </div>

                      <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/30">
                        By continuing, you agree to our Terms
                      </div>
                    </div>
                  )}
                </div>
            }

          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={onOpen}
            className="md:hidden text-gray-700 dark:text-gray-200 focus:outline-none"
            aria-label="Open menu"
          >
            <RiMenu3Fill size={28} />
          </button>
        </nav>
      </header>

      {/* Mobile Drawer - Fixed dark mode styling */}
      <Drawer placement="left" onClose={onClose} isOpen={isOpen} size="xs">
        <DrawerContent className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
          <DrawerHeader className="border-b border-gray-200 dark:border-gray-700 flex justify-between items-center p-4 bg-white dark:bg-gray-900">
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400" style={{ fontFamily: "'Dancing Script', cursive" }}>CoderHaveli</span>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
              aria-label="Close menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </DrawerHeader>

          <DrawerBody className="p-0 flex flex-col h-full bg-white dark:bg-gray-900">

            {/* Main Navigation */}
            <nav className="flex-1 overflow-y-auto bg-white dark:bg-gray-900">
              <ul className="py-2">
                {navItems.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.slug}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center px-4 py-3 transition-colors duration-200
       ${isActive
                          ? "bg-amber-100/50 dark:bg-gray-800 text-amber-600 dark:text-amber-400"
                          : "text-gray-700 dark:text-gray-200 hover:bg-amber-50/50 dark:hover:bg-gray-800"
                        }`
                      }
                    >
                      <span className="font-medium">{item.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* User Section */}
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900">
              {isAuthenticated ? (
                <>
                  {/* User Profile */}
                  <div className="flex items-center mb-4">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt="User profile"
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-gray-700 flex items-center justify-center mr-3">
                        <RiAccountCircleLine className="text-amber-600 dark:text-amber-400 text-2xl" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Link
                      to="/profile"
                      onClick={onClose}
                      className="flex items-center justify-center py-3 px-4 rounded-lg bg-amber-50 dark:bg-gray-800 hover:bg-amber-100 dark:hover:bg-gray-700 transition-colors duration-200 text-amber-600 dark:text-amber-400"
                    >
                      <FaUser className="mr-2 flex-shrink-0" />
                      <span className="truncate">Profile</span>
                    </Link>
                    <Link
                      to="/mycourse"
                      onClick={onClose}
                      className="flex items-center justify-center py-3 px-4 rounded-lg bg-amber-50 dark:bg-gray-800 hover:bg-amber-100 dark:hover:bg-gray-700 transition-colors duration-200 text-amber-600 dark:text-amber-400"
                    >
                      <FaLaptopCode className="mr-2 flex-shrink-0" />
                      <span className="truncate">My Courses</span>
                    </Link>
                    <Logout
                      onClick={onClose}
                      className="flex items-center justify-center py-3 px-4 rounded-lg bg-amber-50 dark:bg-gray-800 hover:bg-amber-100 dark:hover:bg-gray-700 transition-colors duration-200 text-amber-600 dark:text-amber-400 sm:col-span-2"
                    >
                      <FaSignOutAlt className="mr-2 flex-shrink-0" />
                      <span className="truncate">Logout</span>
                    </Logout>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="block w-full py-2.5 px-4 rounded-lg bg-amber-600 dark:bg-amber-500 hover:bg-amber-700 dark:hover:bg-amber-600 text-white dark:text-gray-950 font-bold text-center transition-colors duration-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={onClose}
                    className="block w-full py-2.5 px-4 rounded-lg border border-amber-600 dark:border-amber-500 text-amber-600 dark:text-amber-400 hover:bg-amber-50/50 dark:hover:bg-gray-800 text-center font-medium transition-colors duration-200"
                  >
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default Header;