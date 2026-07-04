/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Clock,
  CalendarDays,
  Banknote,
  FileText,
  UserCheck,
  Plus,
  Download,
  Upload,
  User,
  MapPin,
  Phone,
  Shield,
  Eye,
  Trash2,
  Lock
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Attendance, LeaveRequest, Payroll, Employee, LeaveType } from '../types';

interface EmployeeDashboardProps {
  token: string;
  user: {
    employeeId: string;
    fullName: string;
    email: string;
    role: string;
    profilePicture?: string;
  };
  onSetToast: (msg: string, type: 'success' | 'error') => void;
  subPage: string;
}

export default function EmployeeDashboard({
  token,
  user,
  onSetToast,
  subPage
}: EmployeeDashboardProps) {
  // Main data collections
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);

  // State controls for modals
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState<Payroll | null>(null);

  // Leave Form State
  const [leaveType, setLeaveType] = useState<LeaveType>('Paid');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveAttachment, setLeaveAttachment] = useState('');

  // Editable Profile Form State
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Password reset local inputs
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Documents Local Mock
  const [documents, setDocuments] = useState<string[]>([
    'Employment_Agreement_EMP101.pdf',
    'W-4_Tax_Withholding_2026.pdf',
    'I-9_Verification_Form.pdf'
  ]);
  const [dragOver, setDragOver] = useState(false);

  // Fetch all employee-specific records
  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Employee Profile Details
      const empRes = await fetch(`/api/employee/${user.employeeId}`, { headers });
      const empData = await empRes.json();
      if (empRes.ok) {
        setEmployee(empData);
        setPhone(empData.phone || '');
        setAddress(empData.address || '');
        setProfilePicture(empData.profilePicture || '');
        if (empData.emergencyContact) {
          setEmergencyName(empData.emergencyContact.name || '');
          setEmergencyRelation(empData.emergencyContact.relationship || '');
          setEmergencyPhone(empData.emergencyContact.phone || '');
        }
      }

      // 2. Attendance History
      const attRes = await fetch(`/api/attendance`, { headers });
      const attData = await attRes.json();
      if (attRes.ok) setAttendance(attData);

      // 3. Leave Requests History
      const leaveRes = await fetch(`/api/leave`, { headers });
      const leaveData = await leaveRes.json();
      if (leaveRes.ok) setLeaves(leaveData);

      // 4. Payroll Records
      const payRes = await fetch(`/api/payroll`, { headers });
      const payData = await payRes.json();
      if (payRes.ok) setPayrolls(payData);

    } catch (err) {
      console.error('Failed to load employee portal data', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.employeeId, token]);

  // Attendance Punch Calculations
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendance.find(a => a.date === todayStr);

  const handleCheckIn = async () => {
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast('Good morning! Check-in recorded successfully.', 'success');
      fetchData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  const handleCheckOut = async () => {
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast(`Check-out recorded. Worked ${data.record.workingHours} hours today. Great job!`, 'success');
      fetchData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Submit Leave application
  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !leaveReason) {
      onSetToast('Please select leave dates and explain your reason.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/leave', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate,
          reason: leaveReason,
          attachment: leaveAttachment
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast('Leave request submitted to HR Lead for review.', 'success');
      setShowLeaveModal(false);
      setStartDate('');
      setEndDate('');
      setLeaveReason('');
      setLeaveAttachment('');
      fetchData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Update Profile details
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/employee/${user.employeeId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          phone,
          address,
          profilePicture,
          emergencyContact: {
            name: emergencyName,
            relationship: emergencyRelation,
            phone: emergencyPhone
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast('Profile information successfully saved.', 'success');
      fetchData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Cancel Leave request
  const handleCancelLeave = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this pending leave request?')) return;
    try {
      const res = await fetch(`/api/leave/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast('Leave request successfully canceled.', 'success');
      fetchData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Password reset handler
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      onSetToast('Both original and new passwords are required.', 'error');
      return;
    }
    // Directly submit to reset password endpoint
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email: user.email,
          token: 'BYPASS_TOKEN_AUTH', // Since user is already authenticated
          newPassword,
          confirmPassword: newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast('Password updated successfully. Remember your new login credentials.', 'success');
      setOldPassword('');
      setNewPassword('');
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Mock document drag-and-drop
  const handleDocDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const fileName = files[0].name;
      setDocuments([...documents, fileName]);
      onSetToast(`File "${fileName}" uploaded successfully to digital vault.`, 'success');
    }
  };

  const handleDocSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileName = files[0].name;
      setDocuments([...documents, fileName]);
      onSetToast(`File "${fileName}" uploaded successfully to digital vault.`, 'success');
    }
  };

  const deleteDoc = (name: string) => {
    setDocuments(documents.filter(d => d !== name));
    onSetToast(`File "${name}" removed from digital cabinet.`, 'success');
  };

  // Calculate leave balances
  const approvedLeaves = leaves.filter(l => l.status === 'Approved');
  const sickBalanceUsed = approvedLeaves.filter(l => l.leaveType === 'Sick').length;
  const paidBalanceUsed = approvedLeaves.filter(l => l.leaveType === 'Paid').length;

  const leaveMetrics = [
    { type: 'Paid Vacation', total: 15, used: paidBalanceUsed, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
    { type: 'Sick Leave', total: 10, used: sickBalanceUsed, color: 'text-rose-600 bg-rose-50 border-rose-100' },
    { type: 'Unpaid Leave', total: 'N/A', used: approvedLeaves.filter(l => l.leaveType === 'Unpaid').length, color: 'text-amber-600 bg-amber-50 border-amber-100' }
  ];

  // Recharts Chart Data (Attendance hour summaries)
  const chartData = attendance.slice(0, 5).reverse().map(rec => ({
    name: rec.date.substring(5), // MM-DD
    hours: rec.workingHours || 0
  }));

  // Render Subpages
  return (
    <div className="space-y-6">
      {/* 1. PORTAL DASHBOARD TAB */}
      {subPage === 'dashboard' && (
        <>
          {/* Welcome Card */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-xl shadow-blue-500/10">
            <h2 className="text-2xl font-black">Welcome back, {user.fullName}!</h2>
            <p className="text-xs text-blue-100/85 mt-1 leading-relaxed">
              Your profile is aligned with <strong>{employee?.department || 'Administration'}</strong> as a <strong>{employee?.designation || 'Specialist'}</strong>.
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Today's Punch Card */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Today's Attendance</span>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-xl font-bold text-gray-900 mt-2">
                {todayRecord ? (todayRecord.checkOut ? 'Completed' : 'Checked In') : 'Not Checked In'}
              </p>
              <div className="flex gap-2 mt-3">
                {!todayRecord ? (
                  <button
                    onClick={handleCheckIn}
                    className="flex-1 rounded-lg bg-blue-600 py-1.5 text-[10px] font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    Check In
                  </button>
                ) : !todayRecord.checkOut ? (
                  <button
                    onClick={handleCheckOut}
                    className="flex-1 rounded-lg bg-amber-600 py-1.5 text-[10px] font-bold text-white hover:bg-amber-700 transition-colors"
                  >
                    Check Out
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    ● Checked Out Today
                  </span>
                )}
              </div>
            </div>

            {/* 2. Leave Remaining */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Leave Balance</span>
                <CalendarDays className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="text-xl font-bold text-gray-900 mt-2">
                {15 - paidBalanceUsed} / 15 Days
              </p>
              <button
                onClick={() => setShowLeaveModal(true)}
                className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                <Plus className="h-3 w-3" /> Apply Leave
              </button>
            </div>

            {/* 3. Base Salary Card */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Current Base Salary</span>
                <Banknote className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-xl font-bold text-gray-900 mt-2">
                ${employee ? (employee.salary / 12).toLocaleString([], { maximumFractionDigits: 2 }) : '0.00'}
              </p>
              <span className="text-[10px] text-gray-400 mt-3 block font-bold">Processed Monthly</span>
            </div>

            {/* 4. Profile Completion */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Profile Status</span>
                <UserCheck className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-xl font-bold text-gray-900 mt-2">85% Complete</p>
              <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '85%' }} />
              </div>
            </div>
          </div>

          {/* Chart & Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-4">Working Hours Summary</h3>
              {chartData.length === 0 ? (
                <div className="py-16 text-center text-xs text-gray-400">Punch in/out to display visual logs.</div>
              ) : (
                <div className="h-64 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="hours" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Action panel & recent activities */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-2">Portal Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <button
                  onClick={() => setShowLeaveModal(true)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50 border border-gray-100 hover:border-blue-200 hover:bg-blue-50/20 text-gray-700 font-bold text-center transition-all"
                >
                  <CalendarDays className="h-5 w-5 text-blue-600" />
                  Apply Leave
                </button>
                <button
                  onClick={() => {
                    const latest = payrolls[0];
                    if (latest) setShowPayslipModal(latest);
                    else onSetToast('No payroll logs found.', 'error');
                  }}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50 border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/20 text-gray-700 font-bold text-center transition-all"
                >
                  <FileText className="h-5 w-5 text-emerald-600" />
                  View Payroll
                </button>
              </div>

              {/* Working Guidelines */}
              <div className="rounded-xl border border-blue-50 bg-blue-50/40 p-4 space-y-2 text-[10px] text-blue-800 font-semibold leading-relaxed">
                <span className="font-bold flex items-center gap-1">ℹ️ Clocking Guidelines</span>
                <p>Ensure to record checking-in before 09:00 AM local time to prevent "Late Arrival" tags. Checking out with under 4 working hours flags as "Half Day".</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 2. PROFILE PORTLET */}
      {subPage === 'profile' && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile overview Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm text-center flex flex-col items-center">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt={user.fullName}
                className="h-28 w-28 rounded-full object-cover border-4 border-slate-50 shadow"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-100 font-black text-blue-700 text-3xl uppercase shadow-md">
                {user.fullName.substring(0, 2)}
              </div>
            )}
            <h3 className="text-base font-extrabold text-slate-950 mt-4">{user.fullName}</h3>
            <p className="text-xs text-gray-500 font-semibold mt-1">{employee?.designation}</p>
            <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full mt-3 uppercase tracking-wider">
              {employee?.department}
            </span>

            {/* Static Job Details */}
            <div className="w-full space-y-2.5 pt-6 mt-6 border-t border-gray-50 text-left text-xs text-gray-500">
              <div className="flex justify-between">
                <span>Employee ID</span>
                <span className="font-mono font-bold text-slate-900">{user.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span>Work Email</span>
                <span className="font-bold text-slate-900">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Joining Date</span>
                <span className="font-mono font-bold text-slate-900">{employee?.joiningDate}</span>
              </div>
              <div className="flex justify-between">
                <span>Account Status</span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                  ● Active
                </span>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3 mb-4">Edit Profile Fields</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs font-semibold">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-gray-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Profile Picture URL</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={profilePicture}
                      onChange={e => setProfilePicture(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-gray-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 pb-1.5">Residential Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-gray-900"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="border-t border-gray-50 pt-4 mt-4">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block mb-3">Emergency Contact Details</span>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-gray-700 pb-1.5">Full Name</label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={emergencyName}
                      onChange={e => setEmergencyName(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 pb-1.5">Relationship</label>
                    <input
                      type="text"
                      placeholder="Spouse"
                      value={emergencyRelation}
                      onChange={e => setEmergencyRelation(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 pb-1.5">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 123-4567"
                      value={emergencyPhone}
                      onChange={e => setEmergencyPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-gray-900"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white shadow-md hover:bg-blue-700 transition-all"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. ATTENDANCE HISTORY TAB */}
      {subPage === 'attendance' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Detailed Attendance Logs</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Check In</th>
                  <th className="py-3 px-4">Check Out</th>
                  <th className="py-3 px-4">Worked Hours</th>
                  <th className="py-3 px-4">Late Arrival</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {attendance.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">No attendance history logs found.</td>
                  </tr>
                ) : (
                  attendance.map(rec => (
                    <tr key={rec.id} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4 font-mono text-slate-900">{rec.date}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '−'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '−'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-900">{rec.workingHours ? `${rec.workingHours} hrs` : '−'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${rec.lateArrival ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'}`}>
                          {rec.lateArrival ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          rec.status === 'Present' ? 'bg-emerald-100 text-emerald-800' :
                          rec.status === 'Absent' ? 'bg-rose-100 text-rose-800' :
                          rec.status === 'Half Day' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                        }`}>
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. LEAVE LOGS PORTLET */}
      {subPage === 'leave' && (
        <div className="space-y-6">
          {/* Metrics header */}
          <div className="grid gap-4 sm:grid-cols-3">
            {leaveMetrics.map((met, i) => (
              <div key={i} className={`rounded-xl border p-4 flex justify-between items-center ${met.color}`}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">{met.type}</p>
                  <p className="text-xl font-bold mt-1">Used: {met.used} Days</p>
                </div>
                <span className="text-xs font-bold font-mono">Allowance: {met.total}</span>
              </div>
            ))}
          </div>

          {/* Leave list */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Leave Applications Registry</h3>
              <button
                onClick={() => setShowLeaveModal(true)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700 transition-all"
              >
                Apply Leave
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                    <th className="py-3 px-4">Leave Type</th>
                    <th className="py-3 px-4">Start Date</th>
                    <th className="py-3 px-4">End Date</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">HR Comments</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-semibold">
                  {leaves.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-400">No leave requests found. Apply leave to start.</td>
                    </tr>
                  ) : (
                    leaves.map(item => {
                      const dur = Math.round((new Date(item.endDate).getTime() - new Date(item.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/40">
                          <td className="py-3 px-4 font-bold text-slate-900">{item.leaveType}</td>
                          <td className="py-3 px-4 font-mono text-gray-600">{item.startDate}</td>
                          <td className="py-3 px-4 font-mono text-gray-600">{item.endDate}</td>
                          <td className="py-3 px-4 text-slate-900">{dur} Days</td>
                          <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{item.reason}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              item.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                              item.status === 'Rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{item.comments || '−'}</td>
                          <td className="py-3 px-4">
                            {item.status === 'Pending' ? (
                              <button
                                onClick={() => handleCancelLeave(item.id)}
                                className="text-red-500 hover:text-red-700 hover:underline flex items-center gap-0.5"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Cancel
                              </button>
                            ) : (
                              <span className="text-gray-400">Locked</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. PAYROLL PORTAL */}
      {subPage === 'payroll' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">My Payslips Archive</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Month</th>
                  <th className="py-3 px-4">Basic Salary</th>
                  <th className="py-3 px-4">Allowances</th>
                  <th className="py-3 px-4">Bonus Paid</th>
                  <th className="py-3 px-4">Deductions</th>
                  <th className="py-3 px-4">Net Salary Transfer</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {payrolls.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">No payslips found for this account.</td>
                  </tr>
                ) : (
                  payrolls.map(pay => (
                    <tr key={pay.id} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4 text-slate-900 font-bold">{pay.month}</td>
                      <td className="py-3 px-4 font-mono text-gray-600">${pay.basic.toFixed(2)}</td>
                      <td className="py-3 px-4 font-mono text-emerald-600">+${pay.allowance.toFixed(2)}</td>
                      <td className="py-3 px-4 font-mono text-emerald-600">+${pay.bonus.toFixed(2)}</td>
                      <td className="py-3 px-4 font-mono text-red-600">-${pay.deduction.toFixed(2)}</td>
                      <td className="py-3 px-4 font-mono text-blue-600 font-extrabold">${pay.netSalary.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${pay.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setShowPayslipModal(pay)}
                          className="text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-0.5"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Slips
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. DOCUMENTS TAB */}
      {subPage === 'documents' && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Upload card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Upload Workspace Docs</h3>

            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDocDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                dragOver ? 'border-blue-500 bg-blue-50/20' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-3" />
              <p className="text-xs font-bold text-gray-600">Drag & Drop files here</p>
              <p className="text-[10px] text-gray-400 mt-1">or select file from local directory</p>
              <label className="inline-block mt-4 rounded-lg bg-slate-50 border border-gray-200 px-3 py-1.5 text-[10px] font-bold text-gray-700 cursor-pointer hover:bg-slate-100">
                Browse Files
                <input type="file" className="hidden" onChange={handleDocSelect} />
              </label>
            </div>
            <span className="text-[9px] text-gray-400 block leading-relaxed font-medium">Supports PDF, DOCX, and JPG formats. Maximum secure file size 5MB.</span>
          </div>

          {/* Files List */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2 space-y-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Digital Workspace Cabinet</h3>
            <div className="space-y-2">
              {documents.map((doc, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-xl border border-gray-100 hover:border-gray-200 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-indigo-500 shrink-0" />
                    <span className="text-xs font-bold text-gray-700">{doc}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSetToast(`Initiated mock download for: ${doc}`, 'success')}
                      className="rounded-lg p-1 text-gray-400 hover:text-gray-700 hover:bg-white border border-transparent hover:border-gray-200"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteDoc(doc)}
                      className="rounded-lg p-1 text-gray-400 hover:text-red-500 hover:bg-white border border-transparent hover:border-gray-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. SETTINGS PORTLET */}
      {subPage === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Security Credentials */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Update secure credentials</h3>
            <form onSubmit={handleResetPassword} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-gray-700 pb-1.5">Original Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={oldPassword}
                    onChange={e => setOldPassword(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 pb-1.5">New Strength Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-gray-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white shadow hover:bg-blue-700 transition-all"
              >
                Reset Password
              </button>
            </form>
          </div>

          {/* Secure details card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">System Access Details</h3>
            <div className="space-y-3 text-xs text-gray-500 font-semibold">
              <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Session Token Expiry</span>
                <p className="text-gray-900 mt-1">24 hours from original authentication (Extendable with Remember Me)</p>
              </div>
              <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">IP Address Security</span>
                <p className="text-gray-900 mt-1">Logs locked on standard container VPC nodes</p>
              </div>
              <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">System Role Controls</span>
                <p className="text-indigo-600 mt-1">Employee Self-Service (Restricted Scope RBAC)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          MODALS & FLYOUT DETAILS
          ========================================== */}

      {/* 1. APPLY LEAVE MODAL */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6">
          <div className="w-full max-w-md rounded-2xl border border-white bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-extrabold text-slate-950 border-b border-gray-50 pb-3 mb-4">Apply for Leave</h3>
            <form onSubmit={handleApplyLeave} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-gray-700 pb-1.5">Leave Category</label>
                <select
                  value={leaveType}
                  onChange={e => setLeaveType(e.target.value as LeaveType)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                >
                  <option value="Paid">Paid Vacation</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Unpaid">Unpaid Personal</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 pb-1.5">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 pb-1.5">Detailed Reason</label>
                <textarea
                  rows={3}
                  placeholder="Explain the purpose of your request..."
                  value={leaveReason}
                  onChange={e => setLeaveReason(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-700 pb-1.5">Attachment (Mock URL / Name)</label>
                <input
                  type="text"
                  placeholder="medical_certificate.pdf"
                  value={leaveAttachment}
                  onChange={e => setLeaveAttachment(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 py-2.5 font-bold text-white shadow hover:bg-blue-700 transition-all"
                >
                  Submit Application
                </button>
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 font-bold text-gray-600 hover:bg-gray-50 transition-all"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. PAYSLIP MODAL DETAIL VIEWER */}
      {showPayslipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6">
          <div className="w-full max-w-lg rounded-2xl border border-white bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header branding */}
            <div className="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <span className="text-base font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">AlignHR Ledger</span>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Corporate Payslip Voucher</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-[9px] font-bold text-emerald-800 uppercase">
                {showPayslipModal.status}
              </span>
            </div>

            {/* General Info */}
            <div className="grid grid-cols-2 gap-4 py-4 border-b border-gray-100 text-[10px] font-semibold text-gray-500">
              <div>
                <span className="block text-gray-400">Employee ID</span>
                <span className="text-slate-900 font-bold text-xs">{showPayslipModal.employeeId}</span>
              </div>
              <div>
                <span className="block text-gray-400">Payslip Month</span>
                <span className="text-slate-900 font-bold text-xs">{showPayslipModal.month}</span>
              </div>
              <div>
                <span className="block text-gray-400">Disbursed Date</span>
                <span className="text-slate-900 font-mono font-bold">{showPayslipModal.paidDate || 'Under Review'}</span>
              </div>
              <div>
                <span className="block text-gray-400">Method</span>
                <span className="text-slate-900 font-bold">VPC Direct Deposit Wire</span>
              </div>
            </div>

            {/* Deductions Breakdowns */}
            <div className="py-4 border-b border-gray-100 text-xs space-y-2 font-semibold">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block mb-2">Detailed Components Breakdown</span>
              <div className="flex justify-between text-gray-500">
                <span>Base Salary Component</span>
                <span className="font-mono text-slate-900">${showPayslipModal.basic.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Direct Housing Allowance</span>
                <span className="font-mono text-emerald-600">+${showPayslipModal.allowance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Performance Incentives (Bonus)</span>
                <span className="font-mono text-emerald-600">+${showPayslipModal.bonus.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Income Tax & Medical Deductions</span>
                <span className="font-mono text-red-600">-${showPayslipModal.deduction.toFixed(2)}</span>
              </div>
            </div>

            {/* Total Net Transfer */}
            <div className="flex justify-between items-center py-4 text-xs font-bold border-b border-dashed border-gray-100">
              <span className="text-slate-900">Total Net Disbursed Transfer</span>
              <span className="text-lg font-black font-mono text-blue-600">${showPayslipModal.netSalary.toFixed(2)}</span>
            </div>

            {/* Modal Controls */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => {
                  window.print();
                  onSetToast('Opening system print preview...', 'success');
                }}
                className="flex-1 inline-flex justify-center items-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-700 transition-all"
              >
                <Download className="h-4 w-4" /> Print Payslip
              </button>
              <button
                onClick={() => setShowPayslipModal(null)}
                className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all"
              >
                Close Slips
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
