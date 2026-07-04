/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { Notification } from './types';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  // Session caching
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('alignhr_token'));
  const [user, setUser] = useState<any>(() => {
    const cached = localStorage.getItem('alignhr_user');
    return cached ? JSON.parse(cached) : null;
  });

  // Navigation states
  const [view, setView] = useState<string>(() => {
    const cachedToken = localStorage.getItem('alignhr_token');
    return cachedToken ? 'dashboard' : 'landing';
  });

  const [subPage, setSubPage] = useState<string>(() => {
    return localStorage.getItem('alignhr_subpage') || 'dashboard';
  });

  // Notifications State
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Mobile drawer controls
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Floating Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Trigger floating toasts
  const handleSetToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };

  // Clear toast after timeout
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync subPage to local storage
  useEffect(() => {
    localStorage.setItem('alignhr_subpage', subPage);
  }, [subPage]);

  // Load and refresh notifications from server
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to pull server notifications', err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 12000); // Poll notifications every 12 seconds
      return () => clearInterval(interval);
    }
  }, [token]);

  // Callback on Login success
  const handleLoginSuccess = (newToken: string, newUser: any) => {
    localStorage.setItem('alignhr_token', newToken);
    localStorage.setItem('alignhr_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setView('dashboard');
    setSubPage('dashboard');
  };

  // Callback on Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (err) {
      console.error('Failed to log out cleanly on server', err);
    }
    localStorage.removeItem('alignhr_token');
    localStorage.removeItem('alignhr_user');
    localStorage.removeItem('alignhr_subpage');
    setToken(null);
    setUser(null);
    setView('landing');
    setSubPage('dashboard');
    handleSetToast('Successfully signed out of AlignHR.', 'success');
  };

  // Mark all notifications read
  const handleMarkNotificationsRead = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error('Failed to read notifications', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      
      {/* 1. PUBLIC ROUTING: LANDING PAGE */}
      {view === 'landing' && (
        <LandingPage
          onNavigate={(target) => setView(target)}
          onSetToast={handleSetToast}
        />
      )}

      {/* 2. PUBLIC ROUTING: CREDENTIALS MANAGEMENT */}
      {(view === 'login' || view === 'register' || view === 'forgot' || view === 'reset') && (
        <AuthPage
          initialMode={view === 'login' ? 'login' : view === 'register' ? 'register' : 'forgot'}
          onNavigate={(target) => setView(target)}
          onLoginSuccess={handleLoginSuccess}
          onSetToast={handleSetToast}
        />
      )}

      {/* 3. SECURE ROUTING: PORTAL WORKSPACES */}
      {view === 'dashboard' && token && user && (
        <div className="flex h-screen w-screen overflow-hidden glass-background relative">
          
          {/* Ambient Decorative Glows */}
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glass-glow-indigo pointer-events-none z-0" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full glass-glow-teal pointer-events-none z-0" />
          <div className="absolute top-[30%] right-[10%] w-[40%] h-[45%] rounded-full glass-glow-pink pointer-events-none z-0" />

          {/* Dynamic Sidebar navigation */}
          <Sidebar
            role={user.role}
            subPage={subPage}
            setSubPage={setSubPage}
            onLogout={handleLogout}
            isOpen={sidebarOpen}
            setIsOpen={setSidebarOpen}
          />

          {/* Core Panel containing Header and Views */}
          <div className="flex-1 flex flex-col overflow-hidden relative z-10">
            
            {/* Header Component */}
            <Navbar
              user={user}
              notifications={notifications}
              onMarkNotificationsRead={handleMarkNotificationsRead}
              onLogout={handleLogout}
              toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              currentPage={user.role === 'Admin' || user.role === 'HR_Officer' ? 'admin' : 'employee'}
              subPage={subPage}
            />

            {/* Scrollable View Area */}
            <main className="flex-1 overflow-y-auto p-6 focus:outline-none bg-slate-50/10">
              
              {/* Dynamic rendering based on role validation */}
              {user.role === 'Admin' || user.role === 'HR_Officer' ? (
                <AdminDashboard
                  token={token}
                  user={user}
                  onSetToast={handleSetToast}
                  subPage={subPage}
                />
              ) : (
                <EmployeeDashboard
                  token={token}
                  user={user}
                  onSetToast={handleSetToast}
                  subPage={subPage}
                />
              )}

            </main>
          </div>
        </div>
      )}

      {/* ==========================================
          TOAST ALERT DISPATCH BOARD
          ========================================== */}
      {toast && (
        <div
          id="global_hrms_toast"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 shadow-2xl transition-all duration-300 transform translate-y-0 scale-100 ${
            toast.type === 'success'
              ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
              : 'border-rose-100 bg-rose-50 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span className="text-xs font-semibold leading-relaxed">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
