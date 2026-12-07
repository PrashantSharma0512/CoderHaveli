'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import axiosInstance from '../helper/axiosInstance';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiKey,
  FiCheckCircle,
  FiClock,
  FiLayers,
  FiCode,
  FiAward,
} from 'react-icons/fi';
import OAuthButtons from './OAuthButtons';

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = registration, 2 = OTP verification
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  // Pre-fill email & show notice if redirected from Newsletter Subscribe
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const preEmail = params.get('email');
    const fromNewsletter = params.get('newsletter') === '1';
    if (preEmail) {
      setForm((prev) => ({ ...prev, email: preEmail }));
    }
    if (fromNewsletter) {
      setMessage({
        text: 'Please register your account first to subscribe to the CoderHaveli newsletter!',
        type: 'success',
      });
    }
  }, []);

  // Handle cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await axiosInstance.post('/api/auth/register', form);
      setMessage({ text: res.data.message, type: 'success' });
      setStep(2);
      setCooldown(60);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Registration failed',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await axiosInstance.post('/api/auth/verify-registration-otp', {
        email: form.email,
        otp,
      });
      setMessage({ text: res.data.message, type: 'success' });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Invalid OTP',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    setIsLoading(true);
    try {
      const res = await axiosInstance.post('/api/auth/resend-registration-otp', {
        email: form.email,
      });
      setMessage({ text: res.data.message, type: 'success' });
      setCooldown(60);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || 'Failed to resend OTP',
        type: 'error',
      });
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
                Start Your Journey.
              </h2>
              <p className="mt-2 text-sm text-amber-50/90 dark:text-gray-300 leading-relaxed">
                Join thousands of developers mastering System Design, JavaScript, DSA, and live coding contests—100% free.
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
                <div
                  key={item.text}
                  className="flex items-center gap-3 bg-white/10 dark:bg-white/5 border border-white/15 dark:border-indigo-500/20 rounded-xl px-3.5 py-2.5 backdrop-blur-xs"
                >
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
              {step === 1 ? 'Create your account' : 'Verify your email'}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {step === 1
                ? 'Get instant access to all tutorials, quizzes, and contests.'
                : `We sent a 6-digit verification code to ${form.email}`}
            </p>
          </div>

          {message.text && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 border ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
              }`}
            >
              {message.type === 'success' && <FiCheckCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Aarav Sharma"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="reg-email" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="reg-password" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={6}
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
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

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <OAuthButtons labelPrefix="Sign up with" />
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-5">
              <div>
                <label htmlFor="otp" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                  6-Digit OTP Code
                </label>
                <div className="relative">
                  <FiKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    maxLength={6}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-base tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify OTP &amp; Continue</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={cooldown > 0 || isLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-700 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cooldown > 0 ? (
                    <>
                      <FiClock className="w-4 h-4" />
                      <span>Resend OTP in {cooldown}s</span>
                    </>
                  ) : (
                    <span>Resend OTP</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 text-center">
            {step === 1 ? (
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 font-bold text-amber-600 hover:text-amber-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition"
                >
                  <span>Sign In</span>
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
              </p>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Didn&apos;t receive the OTP? Check your spam folder or wait for the resend timer.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
