/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  CalendarCheck,
  Banknote,
  Search,
  Plus,
  Download,
  Edit2,
  Trash2,
  Check,
  X,
  FileText,
  UserCheck,
  TrendingUp,
  Building2,
  Activity,
  UserPlus,
  Database as DatabaseIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Employee,
  Attendance,
  LeaveRequest,
  Payroll,
  Department,
  AuditLog,
  EmployeeStatus,
  LeaveStatus
} from '../types';

interface AdminDashboardProps {
  token: string;
  user: {
    id: string;
    employeeId: string;
    email: string;
    role: string;
  };
  onSetToast: (msg: string, type: 'success' | 'error') => void;
  subPage: string;
}

export default function AdminDashboard({
  token,
  user,
  onSetToast,
  subPage
}: AdminDashboardProps) {
  // Master states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Supabase Sync States
  const [supabaseStatus, setSupabaseStatus] = useState<{
    enabled: boolean;
    connected: boolean;
    lastSyncedAt: string | null;
    error: string | null;
    sqlToRun: string;
  } | null>(null);
  const [loadingSupabase, setLoadingSupabase] = useState(false);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals & Forms State
  const [showEmpModal, setShowEmpModal] = useState<Employee | 'new' | null>(null);
  const [showPayrollModal, setShowPayrollModal] = useState<Payroll | 'new' | null>(null);

  // Employee Form State
  const [empIdInput, setEmpIdInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [deptInput, setDeptInput] = useState('Engineering');
  const [desigInput, setDesigInput] = useState('Software Engineer');
  const [salaryInput, setSalaryInput] = useState('80000');
  const [addressInput, setAddressInput] = useState('');
  const [joiningDateInput, setJoiningDateInput] = useState('');
  const [empStatusInput, setEmpStatusInput] = useState<EmployeeStatus>('Active');
  const [pfpInput, setPfpInput] = useState('');

  // Emergency contact fields
  const [emerName, setEmerName] = useState('');
  const [emerRelation, setEmerRelation] = useState('');
  const [emerPhone, setEmerPhone] = useState('');

  // Leave approval supervisor comment
  const [approvalComments, setApprovalComments] = useState<{ [key: string]: string }>({});

  // Payroll processing state
  const [payrollMonthInput, setPayrollMonthInput] = useState('2026-07');
  const [basicSalaryInput, setBasicSalaryInput] = useState('5000');
  const [allowanceInput, setAllowanceInput] = useState('500');
  const [bonusInput, setBonusInput] = useState('0');
  const [deductionInput, setDeductionInput] = useState('200');
  const [payrollStatusInput, setPayrollStatusInput] = useState<'Paid' | 'Pending'>('Paid');
  const [selectedPayrollEmp, setSelectedPayrollEmp] = useState('');

  // Fetch all administrative datasets
  const fetchAllData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Employees directory
      const empRes = await fetch('/api/employees', { headers });
      const empData = await empRes.json();
      if (empRes.ok) setEmployees(empData);

      // 2. Attendance registry
      const attRes = await fetch('/api/attendance', { headers });
      const attData = await attRes.json();
      if (attRes.ok) setAttendance(attData);

      // 3. Leave applications
      const leaveRes = await fetch('/api/leave', { headers });
      const leaveData = await leaveRes.json();
      if (leaveRes.ok) setLeaves(leaveData);

      // 4. Payroll liabilities
      const payRes = await fetch('/api/payroll', { headers });
      const payData = await payRes.json();
      if (payRes.ok) setPayrolls(payData);

      // 5. Departments list
      const deptRes = await fetch('/api/departments', { headers });
      const deptData = await deptRes.json();
      if (deptRes.ok) setDepartments(deptData);

      // 6. Audit logs (Admin only)
      if (user.role === 'Admin') {
        const logRes = await fetch('/api/audit-logs', { headers });
        const logData = await logRes.json();
        if (logRes.ok) setAuditLogs(logData);
      }

    } catch (err) {
      console.error('Failed to load admin dashboard datasets', err);
    }
  };

  const fetchSupabaseStatus = async () => {
    try {
      const res = await fetch('/api/supabase/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSupabaseStatus(data);
      }
    } catch (err) {
      console.error('Failed to fetch Supabase status', err);
    }
  };

  const handleSupabaseSync = async (direction: 'push' | 'pull') => {
    setLoadingSupabase(true);
    try {
      const res = await fetch('/api/supabase/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ direction })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onSetToast(data.message || 'Database sync completed successfully.', 'success');
      setSupabaseStatus(data.status);
      if (direction === 'pull') {
        fetchAllData(); // Refresh datasets
      }
    } catch (err: any) {
      onSetToast(err.message || 'Sync failed.', 'error');
    } finally {
      setLoadingSupabase(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [token, user.role]);

  useEffect(() => {
    if (subPage === 'settings') {
      fetchSupabaseStatus();
    }
  }, [subPage, token]);

  // Open Modal Helpers
  const handleOpenEmpModal = (type: Employee | 'new') => {
    if (type === 'new') {
      setShowEmpModal('new');
      setEmpIdInput(`EMP${Math.floor(100 + Math.random() * 900)}`);
      setFullNameInput('');
      setEmailInput('');
      setPhoneInput('');
      setDeptInput('Engineering');
      setDesigInput('Software Engineer');
      setSalaryInput('85000');
      setAddressInput('');
      setJoiningDateInput(new Date().toISOString().split('T')[0]);
      setEmpStatusInput('Active');
      setPfpInput('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120');
      setEmerName('');
      setEmerRelation('');
      setEmerPhone('');
    } else {
      setShowEmpModal(type);
      setEmpIdInput(type.employeeId);
      setFullNameInput(type.fullName);
      setEmailInput(type.email);
      setPhoneInput(type.phone);
      setDeptInput(type.department);
      setDesigInput(type.designation);
      setSalaryInput(String(type.salary));
      setAddressInput(type.address || '');
      setJoiningDateInput(type.joiningDate || '');
      setEmpStatusInput(type.status);
      setPfpInput(type.profilePicture || '');
      if (type.emergencyContact) {
        setEmerName(type.emergencyContact.name || '');
        setEmerRelation(type.emergencyContact.relationship || '');
        setEmerPhone(type.emergencyContact.phone || '');
      } else {
        setEmerName('');
        setEmerRelation('');
        setEmerPhone('');
      }
    }
  };

  // Submit employee Add/Edit
  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empIdInput || !fullNameInput || !emailInput || !phoneInput || !salaryInput) {
      onSetToast('Please fill in all required profile fields.', 'error');
      return;
    }

    const payload = {
      employeeId: empIdInput,
      fullName: fullNameInput,
      email: emailInput,
      phone: phoneInput,
      department: deptInput,
      designation: desigInput,
      salary: Number(salaryInput),
      address: addressInput,
      joiningDate: joiningDateInput,
      status: empStatusInput,
      profilePicture: pfpInput,
      emergencyContact: {
        name: emerName,
        relationship: emerRelation,
        phone: emerPhone
      }
    };

    try {
      const isNew = showEmpModal === 'new';
      const url = isNew ? '/api/employee' : `/api/employee/${(showEmpModal as Employee).employeeId}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      onSetToast(data.message || 'Employee profile synchronized.', 'success');
      setShowEmpModal(null);
      fetchAllData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Delete employee (Admin only)
  const handleDeleteEmployee = async (empId: string) => {
    if (!confirm(`Are you sure you want to permanently delete Employee ${empId}? This will remove all associated user credentials.`)) return;

    try {
      const res = await fetch(`/api/employee/${empId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      onSetToast(data.message, 'success');
      fetchAllData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Approve / Reject Leave
  const handleLeaveResolution = async (id: string, status: 'Approved' | 'Rejected') => {
    const comments = approvalComments[id] || '';
    try {
      const res = await fetch(`/api/leave/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, comments })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      onSetToast(`Leave application set to ${status}.`, 'success');
      // Clear comments for this item
      setApprovalComments(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      fetchAllData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Process and generate Payroll
  const handleProcessPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayrollEmp || !payrollMonthInput) {
      onSetToast('Please select an employee and choose the billing month.', 'error');
      return;
    }

    const isNew = showPayrollModal === 'new';
    const payId = isNew ? `pay_gen_${Date.now()}` : (showPayrollModal as Payroll).id;

    try {
      const res = await fetch(`/api/payroll/${payId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          employeeId: selectedPayrollEmp,
          month: payrollMonthInput,
          basic: Number(basicSalaryInput),
          allowance: Number(allowanceInput),
          bonus: Number(bonusInput),
          deduction: Number(deductionInput),
          status: payrollStatusInput,
          paidDate: payrollStatusInput === 'Paid' ? new Date().toISOString().split('T')[0] : ''
        })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      onSetToast('Payroll ledger row synchronized successfully.', 'success');
      setShowPayrollModal(null);
      fetchAllData();
    } catch (err: any) {
      onSetToast(err.message, 'error');
    }
  };

  // Export Employee list to fake CSV
  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Employee ID,Full Name,Email,Phone,Department,Designation,Joining Date,Salary,Status\n';

    employees.forEach(e => {
      const row = `"${e.employeeId}","${e.fullName}","${e.email}","${e.phone}","${e.department}","${e.designation}","${e.joiningDate}",${e.salary},"${e.status}"`;
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'alignhr_employees_directory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onSetToast('Exporting employee spreadsheet data...', 'success');
  };

  // Filter employees
  const filteredEmployees = employees.filter(e => {
    const term = searchTerm.toLowerCase();
    const matchSearch = e.fullName.toLowerCase().includes(term) ||
      e.employeeId.toLowerCase().includes(term) ||
      e.designation.toLowerCase().includes(term) ||
      e.email.toLowerCase().includes(term);

    const matchDept = deptFilter ? e.department === deptFilter : true;
    const matchStatus = statusFilter ? e.status === statusFilter : true;

    return matchSearch && matchDept && matchStatus;
  });

  // KPI calculations
  const totalEmp = employees.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const presentToday = attendance.filter(a => a.date === todayStr && (a.status === 'Present' || a.status === 'Half Day')).length;
  const absentToday = attendance.filter(a => a.date === todayStr && a.status === 'Absent').length;
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
  const payrollLiability = payrolls.reduce((acc, curr) => acc + curr.netSalary, 0);

  // Recharts Chart datasets
  // Department Distribution Data
  const deptData = departments.map(d => ({
    name: d.name.substring(0, 10),
    count: d.employeeCount || 0
  }));

  const COLORS = ['#2563eb', '#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  // Attendance bar dataset
  const dateCounts = attendance.reduce((acc: { [key: string]: { present: number; absent: number } }, curr) => {
    const date = curr.date.substring(5); // MM-DD
    if (!acc[date]) {
      acc[date] = { present: 0, absent: 0 };
    }
    if (curr.status === 'Present' || curr.status === 'Half Day') {
      acc[date].present += 1;
    } else if (curr.status === 'Absent') {
      acc[date].absent += 1;
    }
    return acc;
  }, {});

  const attendanceChartData = Object.keys(dateCounts).slice(0, 5).reverse().map(date => ({
    name: date,
    Present: dateCounts[date].present,
    Absent: dateCounts[date].absent
  }));

  return (
    <div className="space-y-6">
      {/* 1. MASTER PORTAL DASHBOARD TAB */}
      {subPage === 'dashboard' && (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Total Headcount</span>
                <Users className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{totalEmp}</p>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-1">● Active Directory</span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Present Today</span>
                <UserCheck className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{presentToday}</p>
              <span className="text-[10px] text-gray-400 font-semibold block mt-1">Workday: {todayStr}</span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Absent Today</span>
                <X className="h-4 w-4 text-red-500" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{absentToday}</p>
              <span className="text-[10px] text-gray-400 font-semibold block mt-1">Requires checkin logs</span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Pending Leaves</span>
                <CalendarCheck className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">{pendingLeaves}</p>
              <span className="text-[10px] text-amber-600 font-semibold block mt-1">● Requires review</span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Total Payroll Liability</span>
                <Banknote className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-extrabold text-gray-900 mt-2">${payrollLiability.toLocaleString([], { maximumFractionDigits: 0 })}</p>
              <span className="text-[10px] text-gray-400 font-semibold block mt-1">Accumulated ledger</span>
            </div>
          </div>

          {/* Recharts visualizations */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Attendance Density */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider mb-4">Daily Attendance Registry Chart</h3>
              {attendanceChartData.length === 0 ? (
                <div className="py-16 text-center text-xs text-gray-400">No attendance data to render chart.</div>
              ) : (
                <div className="h-64 text-xs font-semibold">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceChartData} margin={{ left: -25 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="Present" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Absent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Department headcount Pie Chart */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm flex flex-col justify-between">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Workforce Department Allocation</h3>
              <div className="h-56 text-xs mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={80} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <span className="text-[10px] text-gray-400 font-semibold block text-center mt-2">Staff Distribution Matrix</span>
            </div>
          </div>
        </>
      )}

      {/* 2. EMPLOYEES DIRECTORY TAB */}
      {subPage === 'employees' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-50 pb-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Employee Directory</h3>
            <div className="flex flex-wrap gap-2">
              <button
                id="btn_admin_add_emp_trigger"
                onClick={() => handleOpenEmpModal('new')}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-all flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add Employee
              </button>
              <button
                id="btn_admin_export_emp"
                onClick={handleExportCSV}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-1 transition-all"
              >
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                id="inp_admin_emp_search"
                type="text"
                placeholder="Search by name, ID, or designation..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2 text-xs"
              />
            </div>
            <div>
              <select
                id="inp_admin_emp_dept_filter"
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
              >
                <option value="">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                id="inp_admin_emp_status_filter"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs"
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Annual Salary</th>
                  <th className="py-3 px-4">Joining Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">No employees found.</td>
                  </tr>
                ) : (
                  filteredEmployees.map(emp => (
                    <tr key={emp.employeeId} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {emp.profilePicture ? (
                            <img
                              src={emp.profilePicture}
                              alt={emp.fullName}
                              className="h-9 w-9 rounded-full object-cover border border-gray-100"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                              {emp.fullName.substring(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-extrabold text-slate-900">{emp.fullName}</p>
                            <span className="font-mono text-[9px] text-gray-400 block font-bold mt-0.5">{emp.employeeId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-gray-900">{emp.email}</p>
                        <span className="text-[10px] text-gray-500 font-semibold block mt-0.5">{emp.phone}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{emp.department}</td>
                      <td className="py-3 px-4 text-gray-600">{emp.designation}</td>
                      <td className="py-3 px-4 font-mono text-slate-900">${emp.salary.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-gray-600">{emp.joiningDate}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${emp.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'}`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            id={`btn_admin_edit_emp_${emp.employeeId}`}
                            onClick={() => handleOpenEmpModal(emp)}
                            className="rounded-lg p-1.5 text-gray-400 hover:text-blue-600 hover:bg-slate-50 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          {user.role === 'Admin' && (
                            <button
                              id={`btn_admin_delete_emp_${emp.employeeId}`}
                              onClick={() => handleDeleteEmployee(emp.employeeId)}
                              className="rounded-lg p-1.5 text-gray-400 hover:text-red-600 hover:bg-slate-50 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ATTENDANCE REGISTRY TAB */}
      {subPage === 'attendance' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Corporate Attendance Log</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Employee ID</th>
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
                    <td colSpan={7} className="py-12 text-center text-gray-400">No attendance history logged yet.</td>
                  </tr>
                ) : (
                  attendance.map(rec => (
                    <tr key={rec.id} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4 font-mono text-slate-900 font-extrabold">{rec.employeeId}</td>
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

      {/* 4. LEAVE REQUESTS APPROVAL TAB */}
      {subPage === 'leave' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Leave Approval Board</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Dates Range</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks Comment</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">No leave requests logged in system.</td>
                  </tr>
                ) : (
                  leaves.map(reqItem => (
                    <tr key={reqItem.id} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4 font-mono font-extrabold text-slate-900">{reqItem.employeeId}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{reqItem.leaveType}</td>
                      <td className="py-3 px-4 font-mono text-gray-600">
                        {reqItem.startDate} to {reqItem.endDate}
                      </td>
                      <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{reqItem.reason}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          reqItem.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                          reqItem.status === 'Rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {reqItem.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {reqItem.status === 'Pending' ? (
                          <input
                            type="text"
                            placeholder="Add remarks..."
                            value={approvalComments[reqItem.id] || ''}
                            onChange={e => setApprovalComments({ ...approvalComments, [reqItem.id]: e.target.value })}
                            className="rounded-lg border border-gray-200 px-2 py-1 text-[11px] w-36 focus:outline-none"
                          />
                        ) : (
                          <p className="text-gray-500 max-w-xs truncate">{reqItem.comments || '−'}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {reqItem.status === 'Pending' ? (
                          <div className="flex justify-end gap-1">
                            <button
                              id={`btn_admin_approve_leave_${reqItem.id}`}
                              onClick={() => handleLeaveResolution(reqItem.id, 'Approved')}
                              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 transition-colors"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              id={`btn_admin_reject_leave_${reqItem.id}`}
                              onClick={() => handleLeaveResolution(reqItem.id, 'Rejected')}
                              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-[10px]">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. ENTERPRISE PAYROLL TAB */}
      {subPage === 'payroll' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-gray-50 pb-3">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Payroll Processing Ledger</h3>
            <button
              id="btn_admin_add_payroll_trigger"
              onClick={() => {
                setShowPayrollModal('new');
                setSelectedPayrollEmp('');
                setBasicSalaryInput('5000');
                setAllowanceInput('500');
                setBonusInput('0');
                setDeductionInput('150');
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700 transition-all flex items-center gap-1"
            >
              <Plus className="h-4 w-4" /> Process Payroll Month
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Billing Month</th>
                  <th className="py-3 px-4">Basic Component</th>
                  <th className="py-3 px-4">Allowance</th>
                  <th className="py-3 px-4">Bonus</th>
                  <th className="py-3 px-4">Deduction</th>
                  <th className="py-3 px-4">Net Transfer</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Disbursed Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {payrolls.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-gray-400">No payroll entries created yet.</td>
                  </tr>
                ) : (
                  payrolls.map(pay => (
                    <tr key={pay.id} className="hover:bg-slate-50/40">
                      <td className="py-3 px-4 font-mono font-extrabold text-slate-900">{pay.employeeId}</td>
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
                      <td className="py-3 px-4 font-mono text-gray-600">{pay.paidDate || '−'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. REPORTS & GROWTH ANALYTICS TAB */}
      {subPage === 'reports' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-5 flex items-center gap-4">
              <div className="rounded-full bg-emerald-50 p-3 text-emerald-600"><TrendingUp className="h-5 w-5" /></div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Hiring Velocity</span>
                <p className="text-xl font-bold mt-1">+15% Month-over-Month</p>
              </div>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 flex items-center gap-4">
              <div className="rounded-full bg-blue-50 p-3 text-blue-600"><Clock className="h-5 w-5" /></div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Mean Working hours</span>
                <p className="text-xl font-bold mt-1">8.4 Hours / Employee</p>
              </div>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 flex items-center gap-4">
              <div className="rounded-full bg-indigo-50 p-3 text-indigo-600"><Building2 className="h-5 w-5" /></div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Department Efficiency</span>
                <p className="text-xl font-bold mt-1">98.2% Sprints alignment</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm text-center py-16 text-gray-400 space-y-2">
            <Activity className="h-8 w-8 text-blue-500 mx-auto" />
            <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">Enterprise Analytics System</h3>
            <p className="text-xs max-w-sm mx-auto leading-relaxed">Detailed corporate compliance reports and hiring velocity indices are auto-compiled at the close of each standard financial fiscal quarter.</p>
          </div>
        </div>
      )}

      {/* 7. DEPARTMENTS DIRECTORY TAB */}
      {subPage === 'departments' && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Active Corporate Departments</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Department Name</th>
                  <th className="py-3 px-4">General Manager</th>
                  <th className="py-3 px-4">Description Overview</th>
                  <th className="py-3 px-4">Active Staff count</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-semibold">
                {departments.map(dept => (
                  <tr key={dept.id} className="hover:bg-slate-50/40">
                    <td className="py-3 px-4 font-extrabold text-slate-900">{dept.name}</td>
                    <td className="py-3 px-4 font-mono text-gray-600">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-gray-700">
                        {dept.manager || 'No Manager Set'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-sm truncate">{dept.description}</td>
                    <td className="py-3 px-4 text-blue-600 font-extrabold">{dept.employeeCount || 0} Employees</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. AUDIT SECURITY SYSTEM LOGS & SUPABASE CLOUD SYNC */}
      {subPage === 'settings' && (
        <div className="space-y-6">
          {/* Supabase Integration Management Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-50 pb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <DatabaseIcon className="h-5 w-5 text-indigo-600 shrink-0" />
                  Supabase Cloud Database Synchronization
                </h3>
                <p className="text-slate-500 text-[11px] font-semibold leading-relaxed">
                  Connect your HRMS data directly to your private Supabase PostgreSQL database for durable cloud persistence.
                </p>
              </div>

              <div className="shrink-0 flex items-center">
                {supabaseStatus?.enabled ? (
                  supabaseStatus?.connected ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700 border border-emerald-100 animate-pulse">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Connected & Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[11px] font-bold text-amber-700 border border-amber-100">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Table Setup Required
                    </span>
                  )
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 text-[11px] font-bold text-slate-600 border border-slate-100">
                    <span className="h-2 w-2 rounded-full bg-slate-400" />
                    Local Cache Offline Mode
                  </span>
                )}
              </div>
            </div>

            {/* Status Information */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider block">Connection Keys Status</span>
                <p className="text-xs font-bold text-slate-700">
                  {supabaseStatus?.enabled ? (
                    <span className="text-emerald-600 font-extrabold">Configured (URL & Service Role Key loaded)</span>
                  ) : (
                    <span className="text-slate-500">Not configured (See .env.example)</span>
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider block">Last Cloud Synchronization</span>
                <p className="text-xs font-mono font-bold text-slate-700">
                  {supabaseStatus?.lastSyncedAt ? (
                    new Date(supabaseStatus.lastSyncedAt).toLocaleString()
                  ) : (
                    'Never'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider block">Backend Storage Engine</span>
                <p className="text-xs font-bold text-slate-700">
                  {supabaseStatus?.connected ? 'Supabase Database Table' : 'local database.json (cache)'}
                </p>
              </div>
            </div>

            {/* Sync Troubleshooting / Action Panel */}
            {supabaseStatus?.enabled ? (
              <div className="space-y-4">
                {supabaseStatus?.error && (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-800 space-y-2">
                    <p className="font-extrabold">🚨 Synchronization Error Alert:</p>
                    <p className="font-semibold leading-relaxed">{supabaseStatus.error}</p>
                  </div>
                )}

                {/* Database Schema Setup Instruction */}
                {!supabaseStatus?.connected && (
                  <div className="p-4 border border-indigo-100 bg-indigo-50/50 rounded-xl space-y-3">
                    <span className="text-xs font-bold text-indigo-950 block">🛠️ Action Required: Initialize Your Supabase Database Table</span>
                    <p className="text-slate-600 text-[11px] font-medium leading-relaxed">
                      To persist your company, workforce, leaves, payroll, and attendance logs on Supabase, copy the following SQL query and execute it in your <strong>Supabase SQL Editor</strong>:
                    </p>
                    <div className="relative">
                      <pre className="p-3 bg-slate-900 text-slate-200 font-mono text-[10px] rounded-lg overflow-x-auto select-all max-h-32">
                        {supabaseStatus?.sqlToRun}
                      </pre>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(supabaseStatus?.sqlToRun || '');
                          onSetToast('SQL Schema script copied to clipboard!', 'success');
                        }}
                        className="absolute top-2 right-2 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2 py-1 rounded shadow-md transition-all"
                      >
                        Copy SQL
                      </button>
                    </div>
                  </div>
                )}

                {/* Control Actions */}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={loadingSupabase}
                    onClick={() => handleSupabaseSync('pull')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md shadow-indigo-500/10 transition-all disabled:opacity-50"
                  >
                    {loadingSupabase ? 'Syncing...' : 'Force Cloud Pull (Restore)'}
                  </button>
                  <button
                    type="button"
                    disabled={loadingSupabase}
                    onClick={() => handleSupabaseSync('push')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all disabled:opacity-50"
                  >
                    Force Cloud Push (Backup)
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 border border-gray-200 bg-slate-50 rounded-xl text-xs space-y-3">
                <span className="font-extrabold text-slate-800 block">How to configure your live Supabase connection:</span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  You are currently operating in <strong>Local Offline Mode</strong> using `database.json` for storage. To save and load your HRMS logs in the cloud:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-600 text-[11px] font-semibold">
                  <li>Create a free account on <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-indigo-600 underline font-bold">Supabase</a>.</li>
                  <li>Copy your <strong>Project URL</strong> and <strong>Service Role JWT Secret API key</strong> (under Settings &gt; API).</li>
                  <li>Set them in your environment variables as <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[10px]">SUPABASE_URL</code> and <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[10px]">SUPABASE_SERVICE_ROLE_KEY</code>.</li>
                  <li>Run the SQL setup query to initialize the table.</li>
                </ol>
              </div>
            )}
          </div>

          {/* Chronological Security Audit Log Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider border-b border-gray-50 pb-3">Chronological Security Audit Log</h3>
            {user.role !== 'Admin' ? (
              <div className="py-12 text-center text-xs text-red-500 font-bold">Only System Administrators possess access rights to view audit trails logs.</div>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2.5 pr-2 text-xs">
                {auditLogs.length === 0 ? (
                  <div className="py-12 text-center text-gray-400">No logs captured in system cache.</div>
                ) : (
                  auditLogs.map(log => (
                    <div key={log.id} className="p-3 border border-gray-100 bg-slate-50/40 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 font-bold">{log.action}</span>
                          <span className="font-mono text-[9px] text-gray-400">{log.id}</span>
                        </div>
                        <p className="text-gray-600 font-semibold">{log.details}</p>
                      </div>
                      <div className="text-right text-[10px] text-gray-400 font-semibold shrink-0">
                        <p>Operator: {log.userId}</p>
                        <p className="mt-0.5 font-mono">{new Date(log.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          MODALS & FLYOUT DETAILS
          ========================================== */}

      {/* 1. EMPLOYEE ADD/EDIT MODAL */}
      {showEmpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl border border-white bg-white p-6 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-extrabold text-slate-950 border-b border-gray-100 pb-3 mb-4">
              {showEmpModal === 'new' ? 'Enroll New Employee' : 'Edit Employee Profile'}
            </h3>
            <form onSubmit={handleSaveEmployee} className="space-y-4 text-xs font-semibold">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Employee ID (Corporate Locked)</label>
                  <input
                    type="text"
                    disabled={showEmpModal !== 'new'}
                    value={empIdInput}
                    onChange={e => setEmpIdInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={fullNameInput}
                    onChange={e => setFullNameInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Corporate Email</label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={e => setPhoneInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-gray-700 pb-1.5">Department</label>
                  <select
                    value={deptInput}
                    onChange={e => setDeptInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Administration">Administration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Designation</label>
                  <input
                    type="text"
                    value={desigInput}
                    onChange={e => setDesigInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Annual Salary ($)</label>
                  <input
                    type="number"
                    value={salaryInput}
                    onChange={e => setSalaryInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Residential Address</label>
                  <input
                    type="text"
                    value={addressInput}
                    onChange={e => setAddressInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Profile Picture URL</label>
                  <input
                    type="text"
                    value={pfpInput}
                    onChange={e => setPfpInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Joining Date</label>
                  <input
                    type="date"
                    value={joiningDateInput}
                    onChange={e => setJoiningDateInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Workforce Status</label>
                  <select
                    value={empStatusInput}
                    onChange={e => setEmpStatusInput(e.target.value as EmployeeStatus)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="border-t border-gray-100 pt-4 mt-2">
                <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider block mb-3">Emergency Contact Card</span>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-gray-700 pb-1.5">Contact Name</label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={emerName}
                      onChange={e => setEmerName(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 pb-1.5">Relationship</label>
                    <input
                      type="text"
                      placeholder="Spouse"
                      value={emerRelation}
                      onChange={e => setEmerRelation(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 pb-1.5">Contact Phone</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 123-4567"
                      value={emerPhone}
                      onChange={e => setEmerPhone(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 py-2.5 font-bold text-white shadow hover:bg-blue-700 transition-all"
                >
                  Save Profile
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmpModal(null)}
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 font-bold text-gray-600 hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. PAYROLL PROCESS MODAL */}
      {showPayrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl border border-white bg-white p-6 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-extrabold text-slate-950 border-b border-gray-100 pb-3 mb-4">
              Process Salary slip
            </h3>
            <form onSubmit={handleProcessPayroll} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-gray-700 pb-1.5">Target Employee</label>
                <select
                  value={selectedPayrollEmp}
                  onChange={e => {
                    setSelectedPayrollEmp(e.target.value);
                    const emp = employees.find(emp => emp.employeeId === e.target.value);
                    if (emp) {
                      setBasicSalaryInput(String(Math.round((emp.salary / 12) * 100) / 100));
                      setAllowanceInput(String(Math.round((emp.salary * 0.1 / 12) * 100) / 100));
                    }
                  }}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(e => (
                    <option key={e.employeeId} value={e.employeeId}>{e.fullName} ({e.employeeId})</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Billing Month</label>
                  <input
                    type="month"
                    value={payrollMonthInput}
                    onChange={e => setPayrollMonthInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Disburse Status</label>
                  <select
                    value={payrollStatusInput}
                    onChange={e => setPayrollStatusInput(e.target.value as 'Paid' | 'Pending')}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  >
                    <option value="Paid">Processed (Direct Transfer)</option>
                    <option value="Pending">On Hold / Pending</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Basic Component ($)</label>
                  <input
                    type="number"
                    value={basicSalaryInput}
                    onChange={e => setBasicSalaryInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Housing Allowance ($)</label>
                  <input
                    type="number"
                    value={allowanceInput}
                    onChange={e => setAllowanceInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-gray-700 pb-1.5">Performance Bonus ($)</label>
                  <input
                    type="number"
                    value={bonusInput}
                    onChange={e => setBonusInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 pb-1.5">Tax / Medical Deduction ($)</label>
                  <input
                    type="number"
                    value={deductionInput}
                    onChange={e => setDeductionInput(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Net Salary estimation */}
              <div className="p-3.5 bg-slate-50 border border-gray-100 rounded-xl flex justify-between items-center text-xs">
                <span className="text-gray-400 font-bold uppercase tracking-wider">Estimated Net Disbursed</span>
                <span className="font-mono text-blue-600 font-bold text-sm">
                  ${(Number(basicSalaryInput) + Number(allowanceInput) + Number(bonusInput) - Number(deductionInput)).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 py-2.5 font-bold text-white shadow hover:bg-blue-700 transition-all"
                >
                  Record and Finalize
                </button>
                <button
                  type="button"
                  onClick={() => setShowPayrollModal(null)}
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-2.5 font-bold text-gray-600 hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
