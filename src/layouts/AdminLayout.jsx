'use client';

import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import Sidebar from '../legacy_pages/admin/Sidebar';
import MobileHeader from '../legacy_pages/admin/MobileHeader';
import DashboardFooter from '../legacy_pages/admin/DashboardFooter';
import {
    ShieldCheckIcon,
    LockClosedIcon,
    ExclamationTriangleIcon,
    ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

function AdminLayout({ children, showShell = true }) {
    const location = useLocation();
    const navigate = useNavigate();

    const {
        isAuthenticated,
        loading,
        initialized,
        role,
        user // Now we can access user details directly
    } = useSelector(state => state.login);
    const [mounted, setMounted] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted || !initialized) return;

        // Not authenticated → redirect to login
        if (!isAuthenticated) {
            navigate('/login', {
                replace: true,
                state: { from: location.pathname }
            });
        }
    }, [mounted, initialized, isAuthenticated, navigate, location.pathname]);

    // Loading / hydration state
    if (!mounted || loading || !initialized) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex flex-col items-center justify-center p-4">
                <div className="max-w-md w-full text-center space-y-8">
                    <div className="relative">
                        <div className="h-32 w-32 mx-auto rounded-full border-8 border-gray-200 dark:border-gray-800"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-24 w-24 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-500 to-amber-600 p-3 rounded-full animate-pulse shadow-lg shadow-amber-500/20">
                            <ShieldCheckIcon className="h-6 w-6 text-white" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                            Securing Admin Dashboard
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Verifying your credentials and permissions...
                        </p>
                        <div className="h-1 w-full bg-gray-200 dark:border-gray-800 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 animate-pulse" style={{ width: '60%' }}></div>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                            Ensuring secure access to administrative functions
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Authenticated but NOT authorized (not admin)
    if (isAuthenticated && role !== 'admin') {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex flex-col items-center justify-center p-4">
                <div className="max-w-2xl w-full text-center space-y-8">
                    <div className="relative">
                        <div className="h-48 w-48 mx-auto rounded-full bg-gradient-to-r from-red-100 to-red-50 dark:from-red-900/20 dark:to-red-800/10 flex items-center justify-center">
                            <div className="h-32 w-32 rounded-full bg-gradient-to-r from-red-200 to-red-100 dark:from-red-800/30 dark:to-red-700/20 flex items-center justify-center">
                                <LockClosedIcon className="h-20 w-20 text-red-500 dark:text-red-400" />
                            </div>
                        </div>
                        <div className="absolute top-4 right-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-3 rounded-full shadow-lg">
                            <ExclamationTriangleIcon className="h-8 w-8 text-yellow-500" />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <h1 className="text-7xl font-bold text-red-600 dark:text-red-500 bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-700">
                                403
                            </h1>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                                Access Restricted
                            </h2>
                        </div>

                        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-xl max-w-lg mx-auto">
                            <div className="space-y-4">
                                <div className="flex items-center justify-center space-x-2 text-red-600 dark:text-red-400">
                                    <ShieldCheckIcon className="h-5 w-5" />
                                    <span className="font-semibold">Admin Privileges Required</span>
                                </div>
                                <p className="text-gray-600 dark:text-gray-300">
                                    Your account ({user?.email || 'User'}) does not have administrative permissions to access this resource.
                                </p>
                                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Required role: <span className="font-bold text-red-500">Administrator</span>
                                        <br />
                                        Your role: <span className="font-bold text-gray-700 dark:text-gray-300 capitalize">{role || 'User'}</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4">
                            <p className="text-gray-500 dark:text-gray-400">
                                Please contact your system administrator if you believe this is an error.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-white border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 font-medium"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl hover:opacity-95 transition-all duration-200 font-medium shadow-lg shadow-amber-500/20"
                                >
                                    Return to Dashboard
                                </button>
                                <button
                                    onClick={() => navigate('/login')}
                                    className="px-6 py-3 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 font-medium flex items-center justify-center gap-2"
                                >
                                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                                    Switch Account
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-8 left-8 text-sm text-gray-400 dark:text-gray-500 hidden md:block" suppressHydrationWarning>
                    <p>Access Log: Unauthorized attempt</p>
                </div>
                <div className="absolute bottom-8 right-8 text-sm text-gray-400 dark:text-gray-500 hidden md:block" suppressHydrationWarning>
                    <p>Security Perimeter Active</p>
                </div>
            </div>
        );
    }

    // If not authenticated but somehow reached here, show loading
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-amber-500 border-t-transparent rounded-full mx-auto" />
                </div>
            </div>
        );
    }

    // Authorized admin - wrap children with unified admin shell when showShell is true
    if (!showShell) {
        return <div>{children}</div>;
    }

    const activeTab = location.pathname.startsWith('/admin/contests') ? 'contests' : 'dashboard';

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
            <MobileHeader
                user={user}
                mobileMenuOpen={mobileMenuOpen}
                setMobileMenuOpen={setMobileMenuOpen}
            />
            <div className="flex flex-col md:flex-row flex-1">
                <Sidebar
                    activeTab={activeTab}
                    mobileMenuOpen={mobileMenuOpen}
                    user={user}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                />
                <div className="flex-1 min-w-0 p-4 md:p-8 overflow-auto">
                    {children}
                </div>
            </div>
            <DashboardFooter />
        </div>
    );
}

export default AdminLayout;