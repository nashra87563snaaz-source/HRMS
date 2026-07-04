/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables immediately
dotenv.config();
import {
  User,
  Employee,
  Attendance,
  LeaveRequest,
  Payroll,
  Department,
  Notification,
  AuditLog
} from '../types';

const DB_FILE = path.join(process.cwd(), 'database.json');

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export interface SupabaseSyncStatus {
  enabled: boolean;
  connected: boolean;
  lastSyncedAt: string | null;
  error: string | null;
  sqlToRun: string;
}

export let supabase: any = null;
if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false
      }
    });
    console.log('✅ Supabase Client initialized.');
  } catch (e) {
    console.error('❌ Failed to initialize Supabase client:', e);
  }
} else {
  console.log('⚠️ Supabase URL or Service Role Key is missing. Falling back to local database.json storage.');
}

const syncStatus: SupabaseSyncStatus = {
  enabled: !!(supabaseUrl && supabaseKey),
  connected: false,
  lastSyncedAt: null,
  error: null,
  sqlToRun: `CREATE TABLE IF NOT EXISTS hello_hrms_state (
  id VARCHAR(50) PRIMARY KEY,
  state JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`
};

export function getSupabaseSyncStatus(): SupabaseSyncStatus {
  syncStatus.enabled = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  return { ...syncStatus };
}

interface DatabaseState {
  users: User[];
  employees: Employee[];
  attendance: Attendance[];
  leaves: LeaveRequest[];
  payroll: Payroll[];
  departments: Department[];
  notifications: Notification[];
  auditLogs: AuditLog[];
}

// Initial/default state
const getInitialState = (): DatabaseState => {
  // Passwords to be hashed: Admin@123, Hr@123, Employee@123
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const hrHash = bcrypt.hashSync('Hr@123', 10);
  const empHash = bcrypt.hashSync('Employee@123', 10);

  const users: User[] = [
    {
      id: 'usr_1',
      employeeId: 'EMP001',
      email: 'admin@hrms.com',
      password: adminHash,
      role: 'Admin',
      createdAt: new Date('2026-01-15T09:00:00Z').toISOString()
    },
    {
      id: 'usr_2',
      employeeId: 'EMP002',
      email: 'hr@hrms.com',
      password: hrHash,
      role: 'HR_Officer',
      createdAt: new Date('2026-01-20T09:00:00Z').toISOString()
    },
    {
      id: 'usr_3',
      employeeId: 'EMP101',
      email: 'john.doe@hrms.com',
      password: empHash,
      role: 'Employee',
      createdAt: new Date('2026-02-01T09:00:00Z').toISOString()
    },
    {
      id: 'usr_4',
      employeeId: 'EMP102',
      email: 'alice.smith@hrms.com',
      password: empHash,
      role: 'Employee',
      createdAt: new Date('2026-02-05T09:00:00Z').toISOString()
    },
    {
      id: 'usr_5',
      employeeId: 'EMP103',
      email: 'robert.jones@hrms.com',
      password: empHash,
      role: 'Employee',
      createdAt: new Date('2026-02-10T09:00:00Z').toISOString()
    }
  ];

  const employees: Employee[] = [
    {
      employeeId: 'EMP001',
      fullName: 'Sarah Jenkins',
      email: 'admin@hrms.com',
      phone: '+1 (555) 019-2834',
      department: 'Administration',
      designation: 'VP of Operations',
      joiningDate: '2026-01-15',
      salary: 125000,
      address: '742 Evergreen Terrace, Springfield',
      emergencyContact: {
        name: 'Richard Jenkins',
        relationship: 'Spouse',
        phone: '+1 (555) 019-2835'
      },
      status: 'Active',
      profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'
    },
    {
      employeeId: 'EMP002',
      fullName: 'Emily Watson',
      email: 'hr@hrms.com',
      phone: '+1 (555) 021-3945',
      department: 'Human Resources',
      designation: 'HR Lead',
      joiningDate: '2026-01-20',
      salary: 85000,
      address: '104 Baker St, London',
      emergencyContact: {
        name: 'Arthur Watson',
        relationship: 'Brother',
        phone: '+1 (555) 021-3946'
      },
      status: 'Active',
      profilePicture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120'
    },
    {
      employeeId: 'EMP101',
      fullName: 'John Doe',
      email: 'john.doe@hrms.com',
      phone: '+1 (555) 010-1234',
      department: 'Engineering',
      designation: 'Senior Software Engineer',
      joiningDate: '2026-02-01',
      salary: 95000,
      address: '123 Main St, Anytown, CA 90210',
      emergencyContact: {
        name: 'Jane Doe',
        relationship: 'Spouse',
        phone: '+1 (555) 010-5678'
      },
      status: 'Active',
      profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120'
    },
    {
      employeeId: 'EMP102',
      fullName: 'Alice Smith',
      email: 'alice.smith@hrms.com',
      phone: '+1 (555) 011-2345',
      department: 'Engineering',
      designation: 'Staff Engineer',
      joiningDate: '2026-02-05',
      salary: 115000,
      address: '456 Oak Ave, Redwood City, CA 94063',
      emergencyContact: {
        name: 'Robert Smith',
        relationship: 'Father',
        phone: '+1 (555) 011-8765'
      },
      status: 'Active',
      profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'
    },
    {
      employeeId: 'EMP103',
      fullName: 'Robert Jones',
      email: 'robert.jones@hrms.com',
      phone: '+1 (555) 012-3456',
      department: 'Marketing',
      designation: 'Growth Specialist',
      joiningDate: '2026-02-10',
      salary: 72000,
      address: '789 Pine Rd, Austin, TX 78701',
      emergencyContact: {
        name: 'Mary Jones',
        relationship: 'Mother',
        phone: '+1 (555) 012-6543'
      },
      status: 'Active',
      profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120'
    }
  ];

  const departments: Department[] = [
    {
      id: 'dept_1',
      name: 'Administration',
      manager: 'EMP001',
      description: 'Corporate leadership, executive strategy, and legal overhead.',
      employeeCount: 1
    },
    {
      id: 'dept_2',
      name: 'Human Resources',
      manager: 'EMP002',
      description: 'Employee relations, talent acquisition, onboarding, and payroll processing.',
      employeeCount: 1
    },
    {
      id: 'dept_3',
      name: 'Engineering',
      manager: 'EMP102',
      description: 'Software development, infrastructure operations, and product quality management.',
      employeeCount: 2
    },
    {
      id: 'dept_4',
      name: 'Marketing',
      manager: 'EMP103',
      description: 'Brand development, user acquisition, digital marketing campaigns.',
      employeeCount: 1
    }
  ];

  // Helper dates (2026-07-01 to 2026-07-03)
  const attendance: Attendance[] = [
    // EMP101 Attendance
    {
      id: 'att_1',
      employeeId: 'EMP101',
      date: '2026-07-01',
      checkIn: '2026-07-01T08:52:10.000Z',
      checkOut: '2026-07-01T17:34:00.000Z',
      workingHours: 8.7,
      lateArrival: false,
      status: 'Present'
    },
    {
      id: 'att_2',
      employeeId: 'EMP101',
      date: '2026-07-02',
      checkIn: '2026-07-02T09:15:30.000Z',
      checkOut: '2026-07-02T18:02:15.000Z',
      workingHours: 8.78,
      lateArrival: true, // check in after 9 AM
      status: 'Present'
    },
    {
      id: 'att_3',
      employeeId: 'EMP101',
      date: '2026-07-03',
      checkIn: '2026-07-03T08:48:00.000Z',
      checkOut: '2026-07-03T17:15:00.000Z',
      workingHours: 8.45,
      lateArrival: false,
      status: 'Present'
    },
    // EMP102 Attendance
    {
      id: 'att_4',
      employeeId: 'EMP102',
      date: '2026-07-01',
      checkIn: '2026-07-01T08:30:15.000Z',
      checkOut: '2026-07-01T17:00:00.000Z',
      workingHours: 8.5,
      lateArrival: false,
      status: 'Present'
    },
    {
      id: 'att_5',
      employeeId: 'EMP102',
      date: '2026-07-02',
      checkIn: '2026-07-02T08:45:00.000Z',
      checkOut: '2026-07-02T17:15:00.000Z',
      workingHours: 8.5,
      lateArrival: false,
      status: 'Present'
    },
    {
      id: 'att_6',
      employeeId: 'EMP102',
      date: '2026-07-03',
      checkIn: '2026-07-03T08:58:00.000Z',
      checkOut: '2026-07-03T17:00:00.000Z',
      workingHours: 8.03,
      lateArrival: false,
      status: 'Present'
    },
    // EMP103 Attendance
    {
      id: 'att_7',
      employeeId: 'EMP103',
      date: '2026-07-01',
      checkIn: '2026-07-01T09:25:00.000Z',
      checkOut: '2026-07-01T17:30:00.000Z',
      workingHours: 8.08,
      lateArrival: true,
      status: 'Present'
    },
    {
      id: 'att_8',
      employeeId: 'EMP103',
      date: '2026-07-02',
      checkIn: '2026-07-02T08:55:00.000Z',
      checkOut: '2026-07-02T17:45:00.000Z',
      workingHours: 8.83,
      lateArrival: false,
      status: 'Present'
    },
    {
      id: 'att_9',
      employeeId: 'EMP103',
      date: '2026-07-03',
      checkIn: '',
      checkOut: '',
      lateArrival: false,
      status: 'Absent'
    }
  ];

  const leaves: LeaveRequest[] = [
    {
      id: 'leave_1',
      employeeId: 'EMP101',
      leaveType: 'Paid',
      startDate: '2026-07-15',
      endDate: '2026-07-17',
      reason: 'Family summer trip planning and relocation tasks.',
      status: 'Pending',
      createdAt: new Date('2026-07-02T10:30:00Z').toISOString()
    },
    {
      id: 'leave_2',
      employeeId: 'EMP102',
      leaveType: 'Sick',
      startDate: '2026-06-10',
      endDate: '2026-06-11',
      reason: 'Dental appointment and recovery.',
      status: 'Approved',
      comments: 'Approved. Get well soon!',
      createdAt: new Date('2026-06-08T14:20:00Z').toISOString()
    },
    {
      id: 'leave_3',
      employeeId: 'EMP103',
      leaveType: 'Unpaid',
      startDate: '2026-07-20',
      endDate: '2026-07-24',
      reason: 'Personal workshop training.',
      status: 'Pending',
      createdAt: new Date('2026-07-03T16:15:00Z').toISOString()
    }
  ];

  const payroll: Payroll[] = [
    // EMP001
    {
      id: 'pay_1',
      employeeId: 'EMP001',
      month: '2026-06',
      basic: 10416.67,
      allowance: 1200,
      bonus: 1000,
      deduction: 450,
      netSalary: 12166.67,
      status: 'Paid',
      paidDate: '2026-06-30'
    },
    // EMP002
    {
      id: 'pay_2',
      employeeId: 'EMP002',
      month: '2026-06',
      basic: 7083.33,
      allowance: 800,
      bonus: 0,
      deduction: 250,
      netSalary: 7633.33,
      status: 'Paid',
      paidDate: '2026-06-30'
    },
    // EMP101
    {
      id: 'pay_3',
      employeeId: 'EMP101',
      month: '2026-06',
      basic: 7916.67,
      allowance: 950,
      bonus: 500,
      deduction: 320,
      netSalary: 9046.67,
      status: 'Paid',
      paidDate: '2026-06-30'
    },
    // EMP102
    {
      id: 'pay_4',
      employeeId: 'EMP102',
      month: '2026-06',
      basic: 9583.33,
      allowance: 1100,
      bonus: 800,
      deduction: 400,
      netSalary: 11083.33,
      status: 'Paid',
      paidDate: '2026-06-30'
    },
    // EMP103
    {
      id: 'pay_5',
      employeeId: 'EMP103',
      month: '2026-06',
      basic: 6000.00,
      allowance: 650,
      bonus: 200,
      deduction: 220,
      netSalary: 6630.00,
      status: 'Paid',
      paidDate: '2026-06-30'
    }
  ];

  const notifications: Notification[] = [
    {
      id: 'notif_1',
      employeeId: 'all',
      title: 'Welcome to HRMS',
      message: 'Welcome Sarah, Emily, John, and team to the brand-new Human Resource Management System!',
      read: false,
      type: 'success',
      createdAt: new Date('2026-06-01T09:00:00Z').toISOString()
    },
    {
      id: 'notif_2',
      employeeId: 'EMP101',
      title: 'Leave Request Received',
      message: 'Your leave application for 2026-07-15 to 2026-07-17 is under review.',
      read: false,
      type: 'leave',
      createdAt: new Date('2026-07-02T10:31:00Z').toISOString()
    },
    {
      id: 'notif_3',
      employeeId: 'all',
      title: 'June Payroll Processed',
      message: 'All salaries for the month of June have been successfully deposited.',
      read: false,
      type: 'payroll',
      createdAt: new Date('2026-06-30T17:00:00Z').toISOString()
    }
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'log_1',
      userId: 'usr_1',
      action: 'SYSTEM_INITIALIZATION',
      details: 'HRMS enterprise database seeded with default Admin, HR, and Employee entities.',
      timestamp: new Date('2026-07-04T00:00:00Z').toISOString()
    }
  ];

  return {
    users,
    employees,
    attendance,
    leaves,
    payroll,
    departments,
    notifications,
    auditLogs
  };
};

export class Database {
  private static state: DatabaseState | null = null;
  private static hasAttemptedPull = false;

  static async pullFromSupabase(): Promise<void> {
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from('hello_hrms_state')
        .select('state')
        .eq('id', 'latest')
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (data && data.state) {
        // Successfully pulled state! Update local state
        this.state = data.state;
        // Also save to database.json as local cache
        fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
        syncStatus.connected = true;
        syncStatus.lastSyncedAt = new Date().toISOString();
        syncStatus.error = null;
        console.log('💾 Successfully synchronized state FROM Supabase cloud storage.');
      } else {
        // Table exists but is empty, or first-time setup
        console.log('⚠️ Supabase state row empty or initialized. Seeding current state to Supabase...');
        await this.pushToSupabase(this.load());
        syncStatus.connected = true;
        syncStatus.lastSyncedAt = new Date().toISOString();
        syncStatus.error = null;
      }
    } catch (err: any) {
      console.error('❌ Supabase pull failed:', err.message || err);
      syncStatus.connected = false;
      syncStatus.error = err.message || JSON.stringify(err);
      
      if (err.code === 'PGRST116' || (err.message && err.message.includes('relation "public.hello_hrms_state" does not exist'))) {
        syncStatus.error = 'Table "hello_hrms_state" does not exist in your Supabase database. Please run the SQL setup script.';
      }
    }
  }

  static async pushToSupabase(state: DatabaseState): Promise<void> {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('hello_hrms_state')
        .upsert({
          id: 'latest',
          state: state,
          updated_at: new Date().toISOString()
        });

      if (error) {
        throw error;
      }

      syncStatus.connected = true;
      syncStatus.lastSyncedAt = new Date().toISOString();
      syncStatus.error = null;
      console.log('☁️ Successfully pushed state TO Supabase cloud storage.');
    } catch (err: any) {
      console.error('❌ Supabase push failed:', err.message || err);
      syncStatus.connected = false;
      syncStatus.error = err.message || JSON.stringify(err);
      
      if (err.code === 'PGRST116' || (err.message && err.message.includes('relation "public.hello_hrms_state" does not exist'))) {
        syncStatus.error = 'Table "hello_hrms_state" does not exist in your Supabase database. Please run the SQL setup script.';
      }
    }
  }

  static load(): DatabaseState {
    if (this.state) {
      return this.state;
    }

    try {
      if (fs.existsSync(DB_FILE)) {
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        this.state = JSON.parse(data);
      }
    } catch (e) {
      console.error('Failed to load database.json, re-initializing...', e);
    }

    if (!this.state) {
      // Initialize with default state
      const defaultState = getInitialState();
      this.save(defaultState);
      this.state = defaultState;
    }

    // Trigger asynchronous background pull on first load
    if (supabase && !this.hasAttemptedPull) {
      this.hasAttemptedPull = true;
      console.log('🔄 Triggering background Supabase pull...');
      this.pullFromSupabase();
    }

    return this.state!;
  }

  static save(state: DatabaseState): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
      this.state = state;
    } catch (e) {
      console.error('Failed to write database.json', e);
    }
  }

  // General utility getters/setters for tables
  static getUsers(): User[] {
    return this.load().users;
  }

  static getEmployees(): Employee[] {
    return this.load().employees;
  }

  static getAttendance(): Attendance[] {
    return this.load().attendance;
  }

  static getLeaves(): LeaveRequest[] {
    return this.load().leaves;
  }

  static getPayroll(): Payroll[] {
    return this.load().payroll;
  }

  static getDepartments(): Department[] {
    return this.load().departments;
  }

  static getNotifications(): Notification[] {
    return this.load().notifications;
  }

  static getAuditLogs(): AuditLog[] {
    return this.load().auditLogs;
  }

  static updateState(updates: Partial<DatabaseState>): void {
    const currentState = this.load();
    const newState = { ...currentState, ...updates };
    this.save(newState);
    
    // Asynchronously push to Supabase in the background
    if (supabase) {
      this.pushToSupabase(newState);
    }
  }

  static logAction(userId: string, action: string, details: string): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      userId,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.updateState({ auditLogs: [newLog, ...logs] });
  }
}
