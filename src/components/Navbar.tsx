/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, Menu, User, LogOut, FileText, CheckCircle, HelpCircle } from 'lucide-react';
import { Notification } from '../types';

interface NavbarProps {
  user: {
    fullName: string;
    email: string;
    role: string;
    profilePicture?: string;
  };
  notifications: Notification[];
  onMarkNotificationsRead: () => void;
  onLogout: () => void;
  toggleSidebar: () => void;
  currentPage: string;
  subPage: string;
}

export default function Navbar({
  user,
  notifications,
  onMarkNotificationsRead,
  onLogout,
  toggleSidebar,
  currentPage,
  subPage
}: NavbarProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getBreadcrumbTitle = () => {
    const main = currentPage === 'admin' ? 'Admin Portal' : 'Employee Portal';
    const sub = subPage.charAt(0).toUpperCase() + subPage.slice(1);
    return { main, sub };
  };

  const { main, sub } = getBreadcrumbTitle();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'leave':
        return <HelpCircle className="h-5 w-5 text-indigo-500" />;
      case 'payroll':
        return <FileText className="h-5 w-5 text-amber-500" />;
      default:
        return <Bell className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between glass-navbar px-6">
      {/* Left side: Hamburger and breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          id="btn_navbar_sidebar_toggle"
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
          <span>{main}</span>
          <span>/</span>
          <span className="text-gray-900">{sub}</span>
        </div>
      </div>

      {/* Right side: Notifications and Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications Icon and Dropdown */}
        <div className="relative">
          <button
            id="btn_navbar_notification_bell"
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              setShowProfileDropdown(false);
            }}
            className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div
              id="panel_navbar_notifications"
              className="absolute right-0 mt-2 w-80 rounded-2xl glass-dropdown p-2 animate-in fade-in slide-in-from-top-3 duration-200"
            >
              <div className="flex items-center justify-between px-3 py-2 border-b border-gray-50">
                <span className="font-semibold text-gray-900 text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      onMarkNotificationsRead();
                      setShowNotifDropdown(false);
                    }}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto py-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400">No notifications yet.</div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      className={`flex gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-lg transition-colors ${
                        !notif.read ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">{getNotificationIcon(notif.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{notif.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notif.message}</p>
                        <span className="text-[9px] text-gray-400 mt-1 block">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            id="btn_navbar_profile_menu"
            onClick={() => {
              setShowProfileDropdown(!showProfileDropdown);
              setShowNotifDropdown(false);
            }}
            className="flex items-center gap-2 rounded-full p-0.5 text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
          >
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.fullName}
                className="h-8 w-8 rounded-full object-cover border border-gray-200"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 text-sm uppercase">
                {user.fullName.substring(0, 2)}
              </div>
            )}
            <span className="hidden text-sm font-medium text-gray-700 md:block pr-1">
              {user.fullName}
            </span>
          </button>

          {showProfileDropdown && (
            <div
              id="panel_navbar_profile_dropdown"
              className="absolute right-0 mt-2 w-56 rounded-2xl glass-dropdown p-1.5 animate-in fade-in slide-in-from-top-3 duration-200"
            >
              <div className="px-3 py-2 border-b border-gray-50">
                <p className="text-xs font-semibold text-gray-900">{user.fullName}</p>
                <p className="text-[11px] text-gray-400 truncate mt-0.5">{user.email}</p>
                <span className="inline-block px-1.5 py-0.5 bg-blue-50 text-blue-700 font-bold text-[9px] rounded mt-1.5 uppercase">
                  {user.role.replace('_', ' ')}
                </span>
              </div>

              <div className="py-1">
                <button
                  onClick={onLogout}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium text-left"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
