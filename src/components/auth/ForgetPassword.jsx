'use client';

import { useState } from 'react';
import axiosInstance from '../helper/axiosInstance';
import { useNavigate, Link } from 'react-router';
import {
  FiMail,
  FiLock,
  FiKey,
  FiArrowRight,
  FiArrowLeft,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiShield,
  FiLayers,
  FiCode,
  FiAward,
} from 'react-icons/fi';

export default function ForgotPassword() {
  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await axiosInstance.post('/api/auth/forgot-password', { email });
      setMessage(res.data.message);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await axiosInstance.post('/api/auth/verify-password-reset-otp', { email, otp });
      setMessage(res.data.message);
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    setIsLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await axiosInstance.post('/api/auth/reset-password', { email, newPassword });
      setMessage(res.data.message);
      setStep('done');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const stepIndex = ['email', 'otp', 'reset'].indexOf(step);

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
                Account Recovery
              </h2>
              <p className="mt-2 text-sm text-amber-50/90 dark:text-gray-300 leading-relaxed">
                Verify your email with a one-time code and get right back to your courses and contests.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-3.5 text-xs sm:text-sm">
            {[
              { icon: FiShield, text: 'Secure 6-digit OTP verification' },
              { icon: FiLayers, text: 'Free System Design & JS Masterclasses' },
              { icon: FiCode, text: '2,800+ DSA Problems & Code Tapasya' },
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
              Reset your password
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {step === 'email' && 'Enter your registered email address to receive an OTP.'}
              {step === 'otp' && `Enter the 6-digit OTP sent to ${email}.`}
              {step === 'reset' && 'Choose a strong new password for your account.'}
              {step === 'done' && 'Password reset successfully! Redirecting to login...'}
            </p>
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-between mb-6 px-2">
            {[
              { id: 'email', label: 'Email' },
              { id: 'otp', label: 'Verify OTP' },
              { id: 'reset', label: 'New Password' },
            ].map((s, i) => {
              const isCurrent = step === s.id;
              const isDone = step === 'done' || stepIndex > i;
              return (
                <div key={s.id} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition ${
                      isDone
                        ? 'bg-emerald-500 text-white'
                        : isCurrent
                        ? 'bg-amber-500 dark:bg-indigo-600 text-white shadow-sm'
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {isDone ? <FiCheckCircle className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className="text-[11px] font-semibold mt-1 text-gray-500 dark:text-gray-400">
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>

          {(error || message) && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 border ${
                error
                  ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
              }`}
            >
              {!error && <FiCheckCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{error || message}</span>
            </div>
          )}

          {step !== 'done' && (
            <form
              onSubmit={
                step === 'email'
                  ? handleSendOtp
                  : step === 'otp'
                  ? handleVerifyOtp
                  : handleResetPassword
              }
              className="space-y-4"
            >
              {step === 'email' && (
                <div>
                  <label htmlFor="recover-email" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                    <input
                      id="recover-email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
              )}

              {step === 'otp' && (
                <div>
                  <label htmlFor="recover-otp" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                    6-Digit OTP Code
                  </label>
                  <div className="relative">
                    <FiKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                    <input
                      id="recover-otp"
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
              )}

              {step === 'reset' && (
                <>
                  <div>
                    <label htmlFor="new-password" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                      <input
                        id="new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Minimum 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      >
                        {showNewPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="block text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                      <input
                        id="confirm-password"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Re-enter new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:focus:ring-indigo-500 focus:border-transparent transition"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-6 rounded-xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-indigo-600 dark:to-indigo-700 dark:hover:from-indigo-500 dark:hover:to-indigo-600 shadow-md shadow-amber-500/20 dark:shadow-indigo-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {step === 'email' && 'Send OTP'}
                      {step === 'otp' && 'Verify OTP'}
                      {step === 'reset' && 'Reset Password'}
                    </span>
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Footer */}
          <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-800 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-600 hover:text-amber-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
