# AlignHR (Human Resource Management System)

> "Every Workday, Perfectly Aligned"

AlignHR is a premium full-stack Human Resource Management System (HRMS) built to automate corporate administration and empower worker self-service. The system aligns personnel management, live punch cards, leaves reviews, and structured salary ledgers under a unified interface.

---

## 🎨 System Core Pillars

1. **Unified Employees Directory**: Track structural metadata, designation hierarchies, corporate contacts, residential addresses, and emergency contacts.
2. **Attendance Punch Card**: Live check-in/out controller featuring automated late arrival flags (post 09:00 AM), fractioned working hour metrics, and visual activity logs.
3. **Leaves Applications Registry**: Direct staff submission portal. Supervisors can approve/reject requests with written comments, which automatically generates calendar entries in the attendance records.
4. **Precise Salary Ledger**: Structured payroll generator supporting itemized housing allowances, performance incentives (bonuses), and tax/medical deductions with downloadable virtual payslip models.
5. **Security Audits & Access Controls**: Strict Role-Based Access Control (RBAC) preventing normal workers from accessing salary tables, paired with chronological audit trail logs tracking administrator changes.

---

## 🔑 Interactive Sandbox Quick Fills

The application comes pre-seeded with three operational profiles so you can test role-specific dashboards instantly:

| Operator Role | Corporate Email | Password | Pre-seeded Features |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@hrms.com` | `Admin@123` | Direct headcount management, full payroll processing, system audit logs |
| **HR Officer** | `hr@hrms.com` | `Hr@123` | Add/Edit employee records, approve leave queues, compute payrolls |
| **General Employee** | `john.doe@hrms.com` | `Employee@123` | Personal punch cards, leave planner requests, document cabinet, payslip history |

---

## 🛰️ REST API Documentation

All secure endpoints require the `Authorization: Bearer <JWT_Token>` request header.

### 🔐 Authentication Module
- `POST /api/register`: Registers a new corporate worker and initializes their profile in the system registry. Dispatches mock welcome emails.
- `POST /api/login`: Validates credentials, logs the entry, and signs a JSON Web Token with customizable expiration (extended to 30 days via "Remember Me").
- `POST /api/forgot-password`: Generates an alphanumeric verification code and routes it to console-intercept emails.
- `POST /api/reset-password`: Commits password changes upon validating alphanumeric tokens.

### 📁 Employee Module
- `GET /api/employees`: Directory search with department and status filtering. Regular employees can view lists but salaries are strictly masked.
- `GET /api/employee/:id`: Returns fully detailed profile cards for admins, or public-only listings for colleagues.
- `POST /api/employee`: (Admin/HR Only) Enrolls a new employee profile and generates default login credentials (`Employee@123`).
- `PUT /api/employee/:id`: Updates profile parameters. Employees are restricted to editing phone, address, profile image, and emergency contacts.
- `DELETE /api/employee/:id`: (Admin Only) Purges employee profiles and cancels access credentials.

### ⏱️ Attendance Module
- `POST /api/checkin`: Commits check-in times. Checks past 09:00 AM flag as `lateArrival`.
- `POST /api/checkout`: Logs checkout timestamps. Calculates fractional working hours.
- `GET /api/attendance`: Retrieves chronological logs. Workers can access their own, whereas supervisors pull general summaries.
- `PUT /api/attendance`: (Admin/HR Only) Manually adds or alters attendance rows.

### 📅 Leaves Module
- `POST /api/leave`: Submits a vacation request. Tracks categories: Paid, Sick, Unpaid.
- `GET /api/leave`: Fetches leave requests registry.
- `PUT /api/leave/:id`: (Admin/HR Only) Approves or rejects leave logs. Approval automatically generates "Leave" status rows in attendance tables for specified dates.
- `DELETE /api/leave/:id`: Cancels pending leave requests.

### 💵 Payroll Module
- `GET /api/payroll`: Returns itemized monthly salary slips.
- `PUT /api/payroll/:id`: (Admin/HR Only) Calculates and locks monthly payslips. Commits direct deposits.

---

## 🛠️ Commands Reference

Start development server:
```bash
npm run dev
```

Execute code validations:
```bash
npm run lint
```

Compile React frontend and Express backend:
```bash
npm run build
```

Launch compiled production bundle:
```bash
npm run start
```
