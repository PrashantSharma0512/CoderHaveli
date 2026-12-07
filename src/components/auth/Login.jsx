'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation, Link } from 'react-router';
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiLogIn,
  FiUserPlus,
  FiCheckCircle,
  FiCode,
  FiAward,
  FiLayers,
} from 'react-icons/fi';
import { checkLogin } from '../../store/slice/authSlice';
import OAuthButtons from './OAuthButtons';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const oauthErr = params.get('oauth_error');
    if (oauthErr) {
      setIsSuccess(false);
      setMessage(oauthErr);
    }
  }, [location.search]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    try {
      const res = await dispatch(checkLogin(form)).unwrap();
      setIsSuccess(true);
      setMessage('Login successful! Redirecting...');
      if (res.user.role === 'admin') {
        setTimeout(() => navigate('/admin'), 900);
      } else {
        setTimeout(() => navigate('/'), 900);
      }
    } catch (err) {
      setIsSuccess(false);
      setMessage(typeof err === 'string' ? err : 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50/60 via-white to-slate-100 dark:from-gray-950 dark:via-gray-950 dark:to-indigo-950/30 p-4 sm:p-6 transition-colors duration-200">
      <div className="w-full max-w-4xl bg-white dark:bg-gray-900 border border-amber-200/80 dark:border-gray-800 rounded-3xl shadow-xl shadow-amber-500/5 dark:shadow-indigo-950/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 dark:from-indigo-950 dark:via-gray-900 dark:to-indigo-900 p-7 sm:p-9 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 dark:bg-indigo-500/15 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-amber-300/20 dark:bg-violet-500/15 blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5 bg-white/95 dark:bg-gray-950/80 px-3.5 py-2 rounded-xl shadow-sm">
              <img src="/coderhaveli-logo.png" alt="CoderHaveli" className="h-7 w-auto object-contain" />
            </Link>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                Code. Create. Conquer.
              </h2>
              <p className="mt-2 text-sm text-amber-50/90 dark:text-gray-300 leading-relaxed">
                Pick up right where you left off—master System Design, JavaScript, DSA, and live coding contests.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-3.5 text-xs sm:text-sm">
            {[
              { icon: FiLayers, text: 'Free System Design & JS Masterclasses' },
              { icon: FiCode, text: '2,800+ DSA Problems & Code Tapasya' },
              { icon: FiAward, text: 'Interactive Diagrams & Topic Quizzes' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="flex items-center gap-3 bg-white/10 dark:bg-white/5 border border-white/15 dark:border-indigo-500/20 rounded-xl px-3.5 py-2.5 backdrop-blur-xs">
                  <Icon className="w-4 h-4 text-amber-100 dark:text-indigo-300 flex-shrink-0" />
                  <span className="font-medium text-white/95">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Sign in to access your courses, streaks, and contest dashboard.
            </p>
          </div>

          {message && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 border ${
                isSuccess
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
              }`}
            >
              {isSuccess && <FiCheckCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-1">
              <label htmlFor="remember-me" className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={(e) => setForm((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                  className="h-4 w-4 rounded border-gray-300 dark:border-gray-700 text-amber-600 dark:text-indigo-500 focus:ring-amber-500 dark:focus:ring-indigo-500 bg-white dark:bg-gray-950"
                />
                <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Remember me</span>
              </label>

              <Link
                to="/forget"
                className="text-xs sm:text-sm font-semibold text-amber-600 hover:text-amber-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <FiLogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <OAuthButtons labelPrefix="Continue with" />
          </form>

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="inline-flex items-center gap-1 font-bold text-amber-600 hover:text-amber-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition"
              >
                <FiUserPlus className="w-3.5 h-3.5" />
                <span>Create Account</span>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
