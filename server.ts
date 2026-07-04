/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { Database, getSupabaseSyncStatus } from './src/server/db';
import {
  Role,
  User,
  Employee,
  Attendance,
  LeaveRequest,
  Payroll,
  Department,
  Notification
} from './src/types';

// Load environment variables
dotenv.config();

export const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'enterprise_hrms_ultra_secure_secret_token_2026';

// Parse JSON bodies
app.use(express.json());

// Initialize database
Database.load();

// ==========================================
// MIDDLEWARES
// ==========================================

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    employeeId: string;
    email: string;
    role: Role;
  };
}

// Authentication Middleware
const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ message: 'Access denied. Authorization token missing.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; employeeId: string; email: string; role: Role };
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: 'Invalid or expired session token.' });
  }
};

// Role Check Middleware
const requireRole = (roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'User not authenticated.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: `Access denied. Requires one of the following roles: ${roles.join(', ')}` });
      return;
    }
    next();
  };
};

// ==========================================
// VALIDATORS
// ==========================================

const validatePassword = (password: string): string | null => {
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Password must contain at least one special character.';
  return null;
};

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// POST /api/register
app.post('/api/register', (req: Request, res: Response): void => {
  const {
    employeeId,
    fullName,
    email,
    password,
    confirmPassword,
    department,
    designation,
    phone,
    role
  } = req.body;

  // Fields check
  if (!employeeId || !fullName || !email || !password || !confirmPassword || !department || !designation || !phone || !role) {
    res.status(400).json({ message: 'All registration fields are required.' });
    return;
  }

  if (password !== confirmPassword) {
    res.status(400).json({ message: 'Passwords do not match.' });
    return;
  }

  // Password Strength check
  const passwordErr = validatePassword(password);
  if (passwordErr) {
    res.status(400).json({ message: passwordErr });
    return;
  }

  const users = Database.getUsers();
  const employees = Database.getEmployees();

  // Check unique constraints
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    res.status(400).json({ message: 'User with this email already exists.' });
    return;
  }
  if (employees.some(e => e.employeeId.toUpperCase() === employeeId.toUpperCase())) {
    res.status(400).json({ message: 'Employee ID already registered.' });
    return;
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userId = `usr_${Date.now()}`;

  const newUser: User = {
    id: userId,
    employeeId: employeeId.toUpperCase(),
    email: email.toLowerCase(),
    password: hashedPassword,
    role: role as Role,
    createdAt: new Date().toISOString()
  };

  const newEmployee: Employee = {
    employeeId: employeeId.toUpperCase(),
    fullName,
    email: email.toLowerCase(),
    phone,
    department,
    designation,
    joiningDate: new Date().toISOString().split('T')[0],
    salary: role === 'Admin' ? 120000 : role === 'HR_Officer' ? 85000 : 60000,
    address: 'Not Provided Yet',
    emergencyContact: {
      name: 'Not Provided',
      relationship: 'Unknown',
      phone: 'Not Provided'
    },
    status: 'Active',
    profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'
  };

  const currentUsers = [...users, newUser];
  const currentEmployees = [...employees, newEmployee];

  // Update Departments count
  const depts = Database.getDepartments().map(d => {
    if (d.name === department) {
      return { ...d, employeeCount: (d.employeeCount || 0) + 1 };
    }
    return d;
  });

  // Welcome Notification
  const welcomeNotif: Notification = {
    id: `notif_${Date.now()}`,
    employeeId: newUser.employeeId,
    title: 'Welcome to HRMS',
    message: `Welcome aboard, ${fullName}! Your profile has been initialized under the ${department} department.`,
    read: false,
    type: 'success',
    createdAt: new Date().toISOString()
  };

  Database.updateState({
    users: currentUsers,
    employees: currentEmployees,
    departments: depts,
    notifications: [welcomeNotif, ...Database.getNotifications()]
  });

  Database.logAction(userId, 'EMPLOYEE_REGISTER', `Created account for ${fullName} (${employeeId})`);

  console.log(`\n📧 [EMAIL MOCK] Sent Welcome Email to ${email}\n"Welcome to HRMS, ${fullName}! Your ID is ${employeeId}."\n`);

  res.status(201).json({ message: 'User registered successfully. Welcome email dispatched.' });
});

// POST /api/login
app.post('/api/login', (req: Request, res: Response): void => {
  const { email, password, rememberMe } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const users = Database.getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || !user.password) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const employees = Database.getEmployees();
  const employee = employees.find(e => e.employeeId === user.employeeId);

  // Generate Session Token (Remember me changes expiry)
  const expiresIn = rememberMe ? '30d' : '1d';
  const token = jwt.sign(
    { id: user.id, employeeId: user.employeeId, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn }
  );

  Database.logAction(user.id, 'USER_LOGIN', `User ${user.email} logged in successfully.`);

  res.json({
    token,
    user: {
      id: user.id,
      employeeId: user.employeeId,
      email: user.email,
      role: user.role,
      fullName: employee ? employee.fullName : 'System Administrator',
      profilePicture: employee ? employee.profilePicture : ''
    }
  });
});

// POST /api/logout
app.post('/api/logout', (req: Request, res: Response): void => {
  res.json({ message: 'Logged out successfully.' });
});

// POST /api/forgot-password
app.post('/api/forgot-password', (req: Request, res: Response): void => {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({ message: 'Email address is required.' });
    return;
  }

  const users = Database.getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    res.status(404).json({ message: 'No registered user found with that email address.' });
    return;
  }

  const resetToken = Math.random().toString(36).substring(2, 10).toUpperCase();

  console.log(`\n📧 [EMAIL MOCK] Sent Password Reset to ${email}\n"Your temporary verification code is: ${resetToken}"\n`);

  res.json({
    message: 'Reset instructions have been sent to your email address.',
    resetToken // Return token for mock verification/UI ease
  });
});

// POST /api/reset-password
app.post('/api/reset-password', (req: Request, res: Response): void => {
  const { email, token, newPassword, confirmPassword } = req.body;

  if (!email || !token || !newPassword || !confirmPassword) {
    res.status(400).json({ message: 'All inputs are required to reset password.' });
    return;
  }

  if (newPassword !== confirmPassword) {
    res.status(400).json({ message: 'Passwords do not match.' });
    return;
  }

  const passwordErr = validatePassword(newPassword);
  if (passwordErr) {
    res.status(400).json({ message: passwordErr });
    return;
  }

  const users = Database.getUsers();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());

  if (userIndex === -1) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  // Update password
  const updatedUsers = [...users];
  updatedUsers[userIndex].password = bcrypt.hashSync(newPassword, 10);

  Database.updateState({ users: updatedUsers });
  Database.logAction(updatedUsers[userIndex].id, 'PASSWORD_RESET', 'User reset their password successfully.');

  res.json({ message: 'Password has been reset successfully. Please login with your new credentials.' });
});

// ==========================================
// EMPLOYEE PROFILE ENDPOINTS
// ==========================================

// GET /api/employees (Admin/HR Officer can search, filter and fetch all)
app.get('/api/employees', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userRole = req.user?.role;
  const { search, department, status } = req.query;

  let employees = Database.getEmployees();

  // Non-privileged users (Employees) can see colleagues, but can only get restricted info or can see lists.
  // The prompt indicates Admin/HR Manage everything, Employee has limited access. We allow all authenticated to view lists, but mask salaries for normal Employees!
  if (search) {
    const term = String(search).toLowerCase();
    employees = employees.filter(e =>
      e.fullName.toLowerCase().includes(term) ||
      e.employeeId.toLowerCase().includes(term) ||
      e.email.toLowerCase().includes(term) ||
      e.designation.toLowerCase().includes(term)
    );
  }

  if (department) {
    employees = employees.filter(e => e.department === String(department));
  }

  if (status) {
    employees = employees.filter(e => e.status === String(status));
  }

  // Hide precise salaries for regular Employee role
  if (userRole === 'Employee') {
    employees = employees.map(e => ({
      ...e,
      salary: 0 // Masked
    }));
  }

  res.json(employees);
});

// GET /api/employee/:id
app.get('/api/employee/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const currentEmployeeId = req.user?.employeeId;
  const userRole = req.user?.role;

  // Normal employees can only fetch their own fully, or other's public info
  if (userRole === 'Employee' && currentEmployeeId !== id) {
    const employee = Database.getEmployees().find(e => e.employeeId === id);
    if (!employee) {
      res.status(404).json({ message: 'Employee not found.' });
      return;
    }
    // Return masked version
    res.json({
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      profilePicture: employee.profilePicture,
      status: employee.status
    });
    return;
  }

  const employee = Database.getEmployees().find(e => e.employeeId === id);
  if (!employee) {
    res.status(404).json({ message: 'Employee not found.' });
    return;
  }

  res.json(employee);
});

// POST /api/employee (Create Employee - Admin/HR_Officer only)
app.post('/api/employee', authenticateToken, requireRole(['Admin', 'HR_Officer']), (req: AuthenticatedRequest, res: Response): void => {
  const {
    employeeId,
    fullName,
    email,
    phone,
    department,
    designation,
    salary,
    address,
    emergencyContact,
    joiningDate
  } = req.body;

  if (!employeeId || !fullName || !email || !phone || !department || !designation || !salary) {
    res.status(400).json({ message: 'Required fields missing.' });
    return;
  }

  const employees = Database.getEmployees();
  if (employees.some(e => e.employeeId.toUpperCase() === employeeId.toUpperCase())) {
    res.status(400).json({ message: 'Employee ID already exists.' });
    return;
  }

  const newEmp: Employee = {
    employeeId: employeeId.toUpperCase(),
    fullName,
    email: email.toLowerCase(),
    phone,
    department,
    designation,
    salary: Number(salary),
    address: address || 'Not Provided',
    emergencyContact: emergencyContact || { name: 'Not Provided', relationship: 'Unknown', phone: 'Not Provided' },
    joiningDate: joiningDate || new Date().toISOString().split('T')[0],
    status: 'Active',
    profilePicture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'
  };

  // Create standard user credentials too
  const users = Database.getUsers();
  const defaultHash = bcrypt.hashSync('Employee@123', 10);
  const newUser: User = {
    id: `usr_${Date.now()}`,
    employeeId: newEmp.employeeId,
    email: newEmp.email,
    password: defaultHash,
    role: 'Employee',
    createdAt: new Date().toISOString()
  };

  // Update Departments Count
  const depts = Database.getDepartments().map(d => {
    if (d.name === department) {
      return { ...d, employeeCount: (d.employeeCount || 0) + 1 };
    }
    return d;
  });

  Database.updateState({
    employees: [...employees, newEmp],
    users: [...users, newUser],
    departments: depts
  });

  Database.logAction(req.user!.id, 'EMPLOYEE_CREATE', `Added employee ${fullName} (${employeeId})`);

  res.status(201).json({ message: 'Employee profile created. Default credentials: Employee@123.' });
});

// PUT /api/employee/:id
app.put('/api/employee/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const currentEmployeeId = req.user?.employeeId;
  const userRole = req.user?.role;

  const employees = Database.getEmployees();
  const empIndex = employees.findIndex(e => e.employeeId === id);

  if (empIndex === -1) {
    res.status(404).json({ message: 'Employee profile not found.' });
    return;
  }

  const updatedEmployees = [...employees];
  const targetEmployee = updatedEmployees[empIndex];

  // Role Constraint Guard: Employees can only edit Phone, Address, Profile Image, Emergency Contact
  if (userRole === 'Employee') {
    if (currentEmployeeId !== id) {
      res.status(403).json({ message: 'Access denied. You cannot edit other employee profiles.' });
      return;
    }

    const { phone, address, profilePicture, emergencyContact } = req.body;
    if (phone !== undefined) targetEmployee.phone = phone;
    if (address !== undefined) targetEmployee.address = address;
    if (profilePicture !== undefined) targetEmployee.profilePicture = profilePicture;
    if (emergencyContact !== undefined) targetEmployee.emergencyContact = emergencyContact;

  } else {
    // Admin / HR Officer can edit everything
    const {
      fullName,
      email,
      phone,
      department,
      designation,
      salary,
      address,
      emergencyContact,
      status,
      profilePicture,
      joiningDate
    } = req.body;

    // Handle department employee count update if department changed
    if (department && department !== targetEmployee.department) {
      const depts = Database.getDepartments().map(d => {
        if (d.name === targetEmployee.department) {
          return { ...d, employeeCount: Math.max(0, (d.employeeCount || 0) - 1) };
        }
        if (d.name === department) {
          return { ...d, employeeCount: (d.employeeCount || 0) + 1 };
        }
        return d;
      });
      Database.updateState({ departments: depts });
    }

    if (fullName !== undefined) targetEmployee.fullName = fullName;
    if (email !== undefined) {
      targetEmployee.email = email.toLowerCase();
      // Keep User table email synced
      const users = Database.getUsers();
      const userIndex = users.findIndex(u => u.employeeId === id);
      if (userIndex !== -1) {
        const updatedUsers = [...users];
        updatedUsers[userIndex].email = email.toLowerCase();
        Database.updateState({ users: updatedUsers });
      }
    }
    if (phone !== undefined) targetEmployee.phone = phone;
    if (department !== undefined) targetEmployee.department = department;
    if (designation !== undefined) targetEmployee.designation = designation;
    if (salary !== undefined) targetEmployee.salary = Number(salary);
    if (address !== undefined) targetEmployee.address = address;
    if (emergencyContact !== undefined) targetEmployee.emergencyContact = emergencyContact;
    if (status !== undefined) targetEmployee.status = status;
    if (profilePicture !== undefined) targetEmployee.profilePicture = profilePicture;
    if (joiningDate !== undefined) targetEmployee.joiningDate = joiningDate;
  }

  Database.updateState({ employees: updatedEmployees });
  Database.logAction(req.user!.id, 'EMPLOYEE_UPDATE', `Updated profile of employee ${targetEmployee.fullName} (${id})`);

  res.json({ message: 'Employee profile updated successfully.', employee: targetEmployee });
});

// DELETE /api/employee/:id (Admin only)
app.delete('/api/employee/:id', authenticateToken, requireRole(['Admin']), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;

  const employees = Database.getEmployees();
  const targetEmployee = employees.find(e => e.employeeId === id);

  if (!targetEmployee) {
    res.status(404).json({ message: 'Employee not found.' });
    return;
  }

  // Deleting process
  const remainingEmployees = employees.filter(e => e.employeeId !== id);
  const remainingUsers = Database.getUsers().filter(u => u.employeeId !== id);

  // Decrement department count
  const depts = Database.getDepartments().map(d => {
    if (d.name === targetEmployee.department) {
      return { ...d, employeeCount: Math.max(0, (d.employeeCount || 0) - 1) };
    }
    return d;
  });

  Database.updateState({
    employees: remainingEmployees,
    users: remainingUsers,
    departments: depts
  });

  Database.logAction(req.user!.id, 'EMPLOYEE_DELETE', `Deleted account and profile for ${targetEmployee.fullName} (${id})`);

  res.json({ message: 'Employee account and associated data successfully purged.' });
});

// ==========================================
// ATTENDANCE MODULE ENDPOINTS
// ==========================================

// POST /api/checkin
app.post('/api/checkin', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const empId = req.user!.employeeId;
  const todayStr = new Date().toISOString().split('T')[0];

  const attendanceRecords = Database.getAttendance();

  // Check if already checked in today
  const existing = attendanceRecords.find(a => a.employeeId === empId && a.date === todayStr);
  if (existing) {
    res.status(400).json({ message: 'You have already checked in for today.' });
    return;
  }

  const checkInTime = new Date();
  
  // Late if checking in after 09:00:00 local time
  // Using 09:00 boundary
  const localHour = checkInTime.getHours();
  const localMinute = checkInTime.getMinutes();
  const isLate = localHour > 9 || (localHour === 9 && localMinute > 0);

  const newRecord: Attendance = {
    id: `att_${Date.now()}`,
    employeeId: empId,
    date: todayStr,
    checkIn: checkInTime.toISOString(),
    lateArrival: isLate,
    status: 'Present'
  };

  Database.updateState({ attendance: [newRecord, ...attendanceRecords] });
  Database.logAction(req.user!.id, 'ATTENDANCE_CHECKIN', `Employee checked in today at ${checkInTime.toLocaleTimeString()}`);

  res.status(201).json({ message: 'Check-in registered successfully.', record: newRecord });
});

// POST /api/checkout
app.post('/api/checkout', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const empId = req.user!.employeeId;
  const todayStr = new Date().toISOString().split('T')[0];

  const attendanceRecords = Database.getAttendance();
  const recordIndex = attendanceRecords.findIndex(a => a.employeeId === empId && a.date === todayStr);

  if (recordIndex === -1) {
    res.status(400).json({ message: 'No check-in record found for today. Please check-in first.' });
    return;
  }

  const record = attendanceRecords[recordIndex];
  if (record.checkOut) {
    res.status(400).json({ message: 'You have already checked out for today.' });
    return;
  }

  const checkOutTime = new Date();
  const checkInTime = new Date(record.checkIn);

  // Compute hours
  const diffMs = checkOutTime.getTime() - checkInTime.getTime();
  const hours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100; // round 2 decimals

  const updatedRecords = [...attendanceRecords];
  updatedRecords[recordIndex] = {
    ...record,
    checkOut: checkOutTime.toISOString(),
    workingHours: hours,
    // If worked less than 4 hours, label as Half Day
    status: hours < 4 ? 'Half Day' : 'Present'
  };

  Database.updateState({ attendance: updatedRecords });
  Database.logAction(req.user!.id, 'ATTENDANCE_CHECKOUT', `Employee checked out today at ${checkOutTime.toLocaleTimeString()}. Worked ${hours} hrs.`);

  res.json({ message: 'Check-out registered successfully.', record: updatedRecords[recordIndex] });
});

// GET /api/attendance
app.get('/api/attendance', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userRole = req.user!.role;
  const empId = req.user!.employeeId;
  const { employeeId, date } = req.query;

  let records = Database.getAttendance();

  // Guard: Employees can only view their own history
  if (userRole === 'Employee') {
    records = records.filter(r => r.employeeId === empId);
  } else {
    // Admin / HR can filter
    if (employeeId) {
      records = records.filter(r => r.employeeId === String(employeeId));
    }
    if (date) {
      records = records.filter(r => r.date === String(date));
    }
  }

  res.json(records);
});

// PUT /api/attendance (Admin/HR Officer edits attendance)
app.put('/api/attendance', authenticateToken, requireRole(['Admin', 'HR_Officer']), (req: AuthenticatedRequest, res: Response): void => {
  const { id, checkIn, checkOut, date, status, employeeId } = req.body;

  if (!id) {
    res.status(400).json({ message: 'Attendance record ID is required to perform edits.' });
    return;
  }

  const attendanceRecords = Database.getAttendance();
  const recordIndex = attendanceRecords.findIndex(r => r.id === id);

  let updatedRecords = [...attendanceRecords];

  if (recordIndex === -1) {
    // Create new attendance manually if target doesn't exist
    if (!employeeId || !date || !status) {
      res.status(400).json({ message: 'Record not found. To create manually, provide employeeId, date, and status.' });
      return;
    }
    const newRec: Attendance = {
      id: `att_${Date.now()}`,
      employeeId,
      date,
      checkIn: checkIn || '',
      checkOut: checkOut || '',
      lateArrival: false,
      status
    };
    updatedRecords = [newRec, ...updatedRecords];
  } else {
    // Update existing
    const existing = updatedRecords[recordIndex];
    let workingHours = existing.workingHours;

    if (checkIn && checkOut) {
      const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
      workingHours = Math.round((diff / (1000 * 60 * 60)) * 100) / 100;
    }

    updatedRecords[recordIndex] = {
      ...existing,
      checkIn: checkIn !== undefined ? checkIn : existing.checkIn,
      checkOut: checkOut !== undefined ? checkOut : existing.checkOut,
      workingHours,
      status: status !== undefined ? status : existing.status,
      date: date !== undefined ? date : existing.date
    };
  }

  Database.updateState({ attendance: updatedRecords });
  Database.logAction(req.user!.id, 'ATTENDANCE_EDIT', `Modified attendance row.`);

  res.json({ message: 'Attendance records updated successfully.' });
});

// ==========================================
// LEAVE MANAGEMENT ENDPOINTS
// ==========================================

// POST /api/leave (Apply Leave)
app.post('/api/leave', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const empId = req.user!.employeeId;
  const { leaveType, startDate, endDate, reason, attachment } = req.body;

  if (!leaveType || !startDate || !endDate || !reason) {
    res.status(400).json({ message: 'Leave type, start date, end date, and reason are required.' });
    return;
  }

  const newLeave: LeaveRequest = {
    id: `leave_${Date.now()}`,
    employeeId: empId,
    leaveType,
    startDate,
    endDate,
    reason,
    attachment: attachment || '',
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  const leaves = Database.getLeaves();
  Database.updateState({ leaves: [newLeave, ...leaves] });

  // Add Notification for HR / Admin
  const hrNotification: Notification = {
    id: `notif_${Date.now()}`,
    employeeId: 'all', // HR & Admin dashboards listen to 'all'
    title: 'New Leave Request',
    message: `${req.user?.email.split('@')[0]} applied for ${leaveType} Leave from ${startDate} to ${endDate}.`,
    read: false,
    type: 'leave',
    createdAt: new Date().toISOString()
  };

  Database.updateState({ notifications: [hrNotification, ...Database.getNotifications()] });
  Database.logAction(req.user!.id, 'LEAVE_APPLY', `Applied for ${leaveType} leave starting ${startDate}`);

  res.status(201).json({ message: 'Leave application submitted successfully.', leave: newLeave });
});

// GET /api/leave
app.get('/api/leave', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userRole = req.user!.role;
  const empId = req.user!.employeeId;

  let leaves = Database.getLeaves();

  if (userRole === 'Employee') {
    leaves = leaves.filter(l => l.employeeId === empId);
  }

  res.json(leaves);
});

// PUT /api/leave/:id (Approve/Reject Leave - HR/Admin)
app.put('/api/leave/:id', authenticateToken, requireRole(['Admin', 'HR_Officer']), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { status, comments } = req.body;

  if (!status || !['Approved', 'Rejected', 'Pending'].includes(status)) {
    res.status(400).json({ message: 'Valid status (Approved/Rejected) is required.' });
    return;
  }

  const leaves = Database.getLeaves();
  const leaveIndex = leaves.findIndex(l => l.id === id);

  if (leaveIndex === -1) {
    res.status(404).json({ message: 'Leave application not found.' });
    return;
  }

  const updatedLeaves = [...leaves];
  const reqItem = updatedLeaves[leaveIndex];

  reqItem.status = status;
  if (comments !== undefined) reqItem.comments = comments;

  // Add notification to target Employee
  const employeeNotif: Notification = {
    id: `notif_${Date.now()}`,
    employeeId: reqItem.employeeId,
    title: `Leave Application ${status}`,
    message: `Your leave request for ${reqItem.startDate} to ${reqItem.endDate} has been ${status.toLowerCase()}.${comments ? ` Comment: "${comments}"` : ''}`,
    read: false,
    type: status === 'Approved' ? 'success' : 'warning',
    createdAt: new Date().toISOString()
  };

  Database.updateState({
    leaves: updatedLeaves,
    notifications: [employeeNotif, ...Database.getNotifications()]
  });

  // If approved, create automated Absent/Leave records in attendance for those dates!
  if (status === 'Approved') {
    const attendanceRecords = Database.getAttendance();
    let updatedAttendance = [...attendanceRecords];

    const start = new Date(reqItem.startDate);
    const end = new Date(reqItem.endDate);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      // Skip weekends (optional, but let's write records for all applied dates or skip Saturday/Sunday)
      const day = d.getDay();
      if (day === 0 || day === 6) continue;

      // Check if attendance already exists
      if (!updatedAttendance.some(a => a.employeeId === reqItem.employeeId && a.date === dateStr)) {
        updatedAttendance.push({
          id: `att_auto_${Date.now()}_${dateStr}`,
          employeeId: reqItem.employeeId,
          date: dateStr,
          checkIn: '',
          checkOut: '',
          lateArrival: false,
          status: 'Leave'
        });
      }
    }
    Database.updateState({ attendance: updatedAttendance });
  }

  Database.logAction(req.user!.id, 'LEAVE_STATUS_UPDATE', `Leave ${id} was set to ${status}`);

  console.log(`\n📧 [EMAIL MOCK] Sent Leave Resolution Email to Employee ${reqItem.employeeId}\n"Your leave request has been ${status}. Supervisor remarks: ${comments || 'None'}"\n`);

  res.json({ message: `Leave application status resolved to: ${status}.`, leave: reqItem });
});

// DELETE /api/leave/:id (Employee cancels/deletes pending leave)
app.delete('/api/leave/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const empId = req.user!.employeeId;

  const leaves = Database.getLeaves();
  const leave = leaves.find(l => l.id === id);

  if (!leave) {
    res.status(404).json({ message: 'Leave application not found.' });
    return;
  }

  if (leave.employeeId !== empId) {
    res.status(403).json({ message: 'Access denied. You cannot cancel other employees leave requests.' });
    return;
  }

  if (leave.status !== 'Pending') {
    res.status(400).json({ message: 'Only leave applications that are currently "Pending" can be canceled.' });
    return;
  }

  const remainingLeaves = leaves.filter(l => l.id !== id);
  Database.updateState({ leaves: remainingLeaves });

  Database.logAction(req.user!.id, 'LEAVE_CANCEL', `Canceled pending leave request (${id})`);

  res.json({ message: 'Leave request successfully retracted.' });
});

// ==========================================
// PAYROLL MODULE ENDPOINTS
// ==========================================

// GET /api/payroll
app.get('/api/payroll', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const userRole = req.user!.role;
  const empId = req.user!.employeeId;
  const { month } = req.query;

  let payrolls = Database.getPayroll();

  if (userRole === 'Employee') {
    payrolls = payrolls.filter(p => p.employeeId === empId);
  }

  if (month) {
    payrolls = payrolls.filter(p => p.month === String(month));
  }

  res.json(payrolls);
});

// PUT /api/payroll/:id (Update or generate Payroll - Admin/HR)
app.put('/api/payroll/:id', authenticateToken, requireRole(['Admin', 'HR_Officer']), (req: AuthenticatedRequest, res: Response): void => {
  const { id } = req.params;
  const { basic, allowance, bonus, deduction, status, paidDate, month, employeeId } = req.body;

  const payrolls = Database.getPayroll();
  const index = payrolls.findIndex(p => p.id === id);

  let updatedPayrolls = [...payrolls];
  let targetPayroll: Payroll;

  if (index === -1) {
    // Generate new payroll entry if it does not exist
    if (!employeeId || !month || basic === undefined) {
      res.status(400).json({ message: 'Payroll record not found. To create, provide employeeId, month, and basic salary.' });
      return;
    }
    const b = Number(basic);
    const a = Number(allowance || 0);
    const bo = Number(bonus || 0);
    const d = Number(deduction || 0);
    const net = b + a + bo - d;

    targetPayroll = {
      id: `pay_${Date.now()}`,
      employeeId,
      month,
      basic: b,
      allowance: a,
      bonus: bo,
      deduction: d,
      netSalary: net,
      status: status || 'Pending',
      paidDate: paidDate || ''
    };
    updatedPayrolls = [targetPayroll, ...updatedPayrolls];
  } else {
    // Update existing payroll entry
    const existing = updatedPayrolls[index];
    const b = basic !== undefined ? Number(basic) : existing.basic;
    const a = allowance !== undefined ? Number(allowance) : existing.allowance;
    const bo = bonus !== undefined ? Number(bonus) : existing.bonus;
    const d = deduction !== undefined ? Number(deduction) : existing.deduction;
    const net = b + a + bo - d;

    updatedPayrolls[index] = {
      ...existing,
      basic: b,
      allowance: a,
      bonus: bo,
      deduction: d,
      netSalary: net,
      status: status !== undefined ? status : existing.status,
      paidDate: paidDate !== undefined ? paidDate : existing.paidDate
    };
    targetPayroll = updatedPayrolls[index];
  }

  Database.updateState({ payroll: updatedPayrolls });

  // Notify employee if paid
  if (status === 'Paid') {
    const payNotif: Notification = {
      id: `notif_${Date.now()}`,
      employeeId: targetPayroll.employeeId,
      title: 'Salary Deposited',
      message: `Your payslip for ${targetPayroll.month} has been finalized. Net Salary: $${targetPayroll.netSalary.toFixed(2)} has been transferred.`,
      read: false,
      type: 'payroll',
      createdAt: new Date().toISOString()
    };
    Database.updateState({ notifications: [payNotif, ...Database.getNotifications()] });
    console.log(`\n📧 [EMAIL MOCK] Sent Salary Direct Deposit Alert to employee ${targetPayroll.employeeId}\n"June Payroll is processed and $${targetPayroll.netSalary.toFixed(2)} is wired."\n`);
  }

  Database.logAction(req.user!.id, 'PAYROLL_UPDATE', `Modified payroll index.`);

  res.json({ message: 'Payroll record synchronized successfully.', payroll: targetPayroll });
});

// GET /api/departments (Utility endpoint)
app.get('/api/departments', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  res.json(Database.getDepartments());
});

// GET /api/supabase/status
app.get('/api/supabase/status', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  res.json(getSupabaseSyncStatus());
});

// POST /api/supabase/sync
app.post('/api/supabase/sync', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { direction } = req.body;
  try {
    if (direction === 'pull') {
      await Database.pullFromSupabase();
      res.json({ message: 'Successfully pulled from Supabase.', status: getSupabaseSyncStatus() });
    } else {
      await Database.pushToSupabase(Database.load());
      res.json({ message: 'Successfully pushed to Supabase.', status: getSupabaseSyncStatus() });
    }
  } catch (e: any) {
    res.status(500).json({ message: e.message || 'Synchronization failed.' });
  }
});

// GET /api/notifications
app.get('/api/notifications', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const empId = req.user!.employeeId;
  const notifs = Database.getNotifications().filter(n => n.employeeId === 'all' || n.employeeId === empId);
  res.json(notifs);
});

// POST /api/notifications/read (Mark all as read)
app.post('/api/notifications/read', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const empId = req.user!.employeeId;
  const updatedNotifs = Database.getNotifications().map(n => {
    if (n.employeeId === 'all' || n.employeeId === empId) {
      return { ...n, read: true };
    }
    return n;
  });
  Database.updateState({ notifications: updatedNotifs });
  res.json({ message: 'Notifications marked as read.' });
});

// GET /api/audit-logs (Admin only)
app.get('/api/audit-logs', authenticateToken, requireRole(['Admin']), (req: AuthenticatedRequest, res: Response): void => {
  res.json(Database.getAuditLogs());
});

// ==========================================
// DEV SERVER & VITE COMPILATION
// ==========================================

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n==================================================`);
    console.log(`⚡ HRMS Full Stack Engine Active on port ${PORT}`);
    console.log(`👉 http://localhost:${PORT}`);
    console.log(`==================================================\n`);
  });
}

if (process.env.NETLIFY !== 'true') {
  startServer();
}
