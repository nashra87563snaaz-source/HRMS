/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'Admin' | 'HR_Officer' | 'Employee';

export type EmployeeStatus = 'Active' | 'Inactive';

export type AttendanceStatus = 'Present' | 'Absent' | 'Half Day' | 'Leave';

export type LeaveType = 'Paid' | 'Sick' | 'Unpaid';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export type PayrollStatus = 'Paid' | 'Pending';

export interface User {
  id: string;
  employeeId: string;
  email: string;
  password?: string; // Omitting password in API responses for security
  role: Role;
  createdAt: string;
}

export interface Employee {
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  salary: number;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  status: EmployeeStatus;
  profilePicture?: string;
  documents?: string[]; // paths or names of uploaded files
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // ISO String or HH:MM
  checkOut?: string; // ISO String or HH:MM
  workingHours?: number; // In hours
  lateArrival: boolean;
  status: AttendanceStatus;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  attachment?: string;
  status: LeaveStatus;
  comments?: string;
  createdAt: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  basic: number;
  allowance: number;
  bonus: number;
  deduction: number;
  netSalary: number;
  status: PayrollStatus;
  paidDate?: string;
}

export interface Department {
  id: string;
  name: string;
  manager?: string; // Manager employeeId
  description: string;
  employeeCount?: number;
}

export interface Notification {
  id: string;
  employeeId: string; // 'all' or specific employeeId
  title: string;
  message: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'leave' | 'payroll';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}
