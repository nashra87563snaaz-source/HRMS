/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  Users,
  User,
  Clock,
  CalendarDays,
  Banknote,
  BarChart3,
  Building2,
  Settings,
  FolderOpen,
  LogOut,
  X
} from 'lucide-react';
import { Role } from '../types';

interface SidebarProps {
  role: Role;
  subPage: string;
  setSubPage: (page: string) => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({
  role,
  subPage,
  setSubPage,
  onLogout,
  isOpen,
  setIsOpen
}: SidebarProps) {
  // Navigation lists based on roles
  const adminMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'leave', label: 'Leave Requests', icon: CalendarDays },
    { id: 'payroll', label: 'Payroll', icon: Banknote },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const employeeMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'leave', label: 'Leave', icon: CalendarDays },
    { id: 'payroll', label: 'Payroll', icon: Banknote },
    { id: 'documents', label: 'Documents', icon: FolderOpen },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const menuItems = (role === 'Admin' || role === 'HR_Officer') ? adminMenuItems : employeeMenuItems;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-45 bg-black/30 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="sidebar_hrms"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col glass-sidebar p-5 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header with Close button */}
        <div className="flex items-center justify-between pb-6 border-b border-white/25">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-indigo-500/20">
              H
            </div>
            <div className="flex flex-col gap-0">
              <span className="text-base font-bold tracking-wider text-slate-800 leading-tight">
                ALIGNHR
              </span>
              <span className="text-[9px] text-indigo-600 font-bold tracking-widest uppercase">
                Enterprise
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-white/40 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 py-6">
          {menuItems.map(item => {
            const IconComponent = item.icon;
            const isActive = subPage === item.id;

            return (
              <button
                key={item.id}
                id={`btn_sidebar_nav_${item.id}`}
                onClick={() => {
                  setSubPage(item.id);
                  setIsOpen(false); // Close drawer on mobile click
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 border ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/10'
                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-900 border-transparent'
                }`}
              >
                <IconComponent className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Sidebar with Logout */}
        <div className="pt-4 border-t border-white/25">
          <button
            id="btn_sidebar_logout"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50/50 border border-transparent hover:border-rose-100 transition-all duration-200"
          >
            <LogOut className="h-4 w-4 shrink-0 text-rose-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
