'use client';

// AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useSelector } from 'react-redux';
import axiosInstance from '../components/helper/axiosInstance';
import Sidebar from './admin/Sidebar';
import ContentContainer from './admin/ContentContainer';
import MobileHeader from './admin/MobileHeader';
import DashboardFooter from './admin/DashboardFooter';

const AdminDashboard = () => {
  const location = useLocation();
  const initialTab = new URLSearchParams(location.search).get('tab') || 'dashboard';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const tabParam = new URLSearchParams(location.search).get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [location.search]);

  // Data states
  const [dashboardData, setDashboardData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [approaches, setApproaches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useSelector(state => state.login);

  // Fetch dashboard overview on mount and when switching to dashboard/analytics
  useEffect(() => {
    const fetchDashboard = async () => {
      if (activeTab !== 'dashboard' && activeTab !== 'analytics' && dashboardData) {
        return;
      }
      try {
        setLoading(true);
        const dashboardResponse = await axiosInstance.get('/api/admin/dashboard');
        setDashboardData(dashboardResponse.data.data);
        setError(null);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [activeTab]);

  // Close mobile menu on tab change
  useEffect(() => {
    if (mobileMenuOpen && window.innerWidth < 768) {
      setMobileMenuOpen(false);
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <MobileHeader
        user={user}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <div className="flex flex-col md:flex-row">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileMenuOpen={mobileMenuOpen}
          user={user}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <ContentContainer
          activeTab={activeTab}
          loading={loading}
          error={error}
          dashboardData={dashboardData}
          questions={questions}
          setQuestions={setQuestions}
          students={students}
          submissions={submissions}
          approaches={approaches}
          setApproaches={setApproaches}
        />
      </div>

      <DashboardFooter />
    </div>
  );
};

export default AdminDashboard;