/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  User,
  Smartphone,
  Briefcase,
  Building,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  KeyRound,
  Fingerprint
} from 'lucide-react';
import { Role } from '../types';

interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'forgot';
  onNavigate: (page: string) => void;
  onLoginSuccess: (token: string, user: any) => void;
  onSetToast: (msg: string, type: 'success' | 'error') => void;
}

export default function AuthPage({
  initialMode = 'login',
  onNavigate,
  onLoginSuccess,
  onSetToast
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Form Inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Registration Inputs
  const [fullName, setFullName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [designation, setDesignation] = useState('Software Engineer');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('Employee');

  // Reset Password Inputs
  const [resetToken, setResetToken] = useState('');
  const [receivedResetToken, setReceivedResetToken] = useState(''); // Mocks what server returns for testing ease
  const [newPassword, setNewPassword] = useState('');

  // Local Processing States
  const [isLoading, setIsLoading] = useState(false);

  // Password rules validation check in real-time
  const [rules, setRules] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  const checkPasswordRules = (p: string) => {
    setRules({
      length: p.length >= 8,
      upper: /[A-Z]/.test(p),
      lower: /[a-z]/.test(p),
      number: /[0-9]/.test(p),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(p)
    });
  };

  const isPasswordValid = rules.length && rules.upper && rules.lower && rules.number && rules.special;

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      onSetToast('Please supply both your corporate email and password.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      onSetToast(`Welcome back, ${data.user.fullName}!`, 'success');
      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      onSetToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Register handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !fullName || !email || !password || !confirmPassword || !phone) {
      onSetToast('Please complete all fields.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      onSetToast('Passwords do not match.', 'error');
      return;
    }

    if (!isPasswordValid) {
      onSetToast('Password must satisfy all security rules.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          fullName,
          email,
          password,
          confirmPassword,
          department,
          designation,
          phone,
          role
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      onSetToast(data.message, 'success');
      // Go to login with prefilled email
      setMode('login');
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      onSetToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot password handler
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      onSetToast('Please supply your registered corporate email.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to dispatch reset code.');
      }

      onSetToast(data.message, 'success');
      if (data.resetToken) {
        setReceivedResetToken(data.resetToken);
        onSetToast(`Demo Token Received: ${data.resetToken}`, 'success');
      }
      setMode('reset');
    } catch (err: any) {
      onSetToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password handler
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken || !newPassword || !confirmPassword) {
      onSetToast('Please fill in all recovery fields.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      onSetToast('Passwords do not match.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          token: resetToken,
          newPassword,
          confirmPassword
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Password reset failed.');
      }

      onSetToast(data.message, 'success');
      setMode('login');
      setPassword('');
      setConfirmPassword('');
      setEmail('');
    } catch (err: any) {
      onSetToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Mock logging profiles for developer ease
  const handleQuickLogin = async (profileType: 'admin' | 'hr' | 'emp') => {
    let mockEmail = 'admin@hrms.com';
    let mockPass = 'Admin@123';

    if (profileType === 'hr') {
      mockEmail = 'hr@hrms.com';
      mockPass = 'Hr@123';
    } else if (profileType === 'emp') {
      mockEmail = 'john.doe@hrms.com';
      mockPass = 'Employee@123';
    }

    setEmail(mockEmail);
    setPassword(mockPass);
    onSetToast(`Prefilled ${profileType.toUpperCase()} credentials! Click Sign In below.`, 'success');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 font-sans relative overflow-hidden">
      {/* Visual background gradient blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-600/10 blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-[100px]" />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white bg-white/70 p-8 shadow-2xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-8">
          <button
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 transition-colors mb-2 group self-start"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to homepage
          </button>
          <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            AlignHR
          </span>
          <h2 className="text-xl font-bold tracking-tight text-slate-950">
            {mode === 'login' && 'Sign In to Portal'}
            {mode === 'register' && 'Create Employee Account'}
            {mode === 'forgot' && 'Account Recovery'}
            {mode === 'reset' && 'Reset Secure Password'}
          </h2>
          <p className="text-xs text-gray-500 max-w-xs">
            {mode === 'login' && 'Enter your corporate credentials to access your dashboards and ledgers.'}
            {mode === 'register' && 'Initialize your profile inside the enterprise system registry.'}
            {mode === 'forgot' && 'Provide your corporate email to generate a high-priority recovery code.'}
            {mode === 'reset' && 'Create a high-strength password that aligns with security policies.'}
          </p>
        </div>

        {/* 1. LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-gray-700 pb-1.5">Corporate Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  id="inp_login_email"
                  type="email"
                  placeholder="admin@hrms.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between pb-1.5">
                <label className="text-gray-700">Password</label>
                <button
                  type="button"
                  id="btn_auth_forgot_trigger"
                  onClick={() => setMode('forgot')}
                  className="text-blue-600 hover:text-blue-700 font-bold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  id="inp_login_password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-10 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  id="btn_login_password_toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember me & submit */}
            <div className="flex items-center gap-2 py-1">
              <input
                id="chk_login_remember"
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="chk_login_remember" className="text-gray-600 cursor-pointer">
                Remember my session for 30 days
              </label>
            </div>

            <button
              id="btn_login_submit"
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>

            {/* Redirect back to Register */}
            <div className="text-center text-gray-500 pt-2 font-medium">
              Don't have an account registered?{' '}
              <button
                type="button"
                id="btn_auth_register_trigger"
                onClick={() => setMode('register')}
                className="text-blue-600 hover:text-blue-700 font-bold hover:underline"
              >
                Register here
              </button>
            </div>

            {/* Mock Quick Logins */}
            <div className="border-t border-dashed border-gray-100 pt-6 mt-6">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider text-center mb-3">
                🔑 Interactive Sandbox Quick Fills
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  className="flex flex-col items-center p-2 rounded-lg border border-gray-100 bg-white hover:border-blue-200 hover:bg-blue-50/20 text-[10px] text-gray-600 hover:text-blue-700 font-bold text-center transition-all"
                >
                  <Fingerprint className="h-4 w-4 text-blue-600 mb-1" />
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('hr')}
                  className="flex flex-col items-center p-2 rounded-lg border border-gray-100 bg-white hover:border-indigo-200 hover:bg-indigo-50/20 text-[10px] text-gray-600 hover:text-indigo-700 font-bold text-center transition-all"
                >
                  <KeyRound className="h-4 w-4 text-indigo-600 mb-1" />
                  HR Officer
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('emp')}
                  className="flex flex-col items-center p-2 rounded-lg border border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/20 text-[10px] text-gray-600 hover:text-emerald-700 font-bold text-center transition-all"
                >
                  <User className="h-4 w-4 text-emerald-600 mb-1" />
                  Employee
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 2. REGISTRATION FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4 text-xs font-semibold max-h-[450px] overflow-y-auto pr-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 pb-1.5">Employee ID</label>
                <div className="relative">
                  <Fingerprint className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_empid"
                    type="text"
                    placeholder="EMP104"
                    value={employeeId}
                    onChange={e => setEmployeeId(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 pb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_fullname"
                    type="text"
                    placeholder="Jane Smith"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 pb-1.5">Corporate Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_email"
                    type="email"
                    placeholder="jane.smith@hrms.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 pb-1.5">Phone Number</label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_phone"
                    type="text"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 pb-1.5">Department</label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <select
                    id="inp_reg_dept"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 focus:outline-none appearance-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Administration">Administration</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-gray-700 pb-1.5">Designation</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_desig"
                    type="text"
                    placeholder="UI/UX Designer"
                    value={designation}
                    onChange={e => setDesignation(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Custom Role selection */}
            <div>
              <label className="block text-gray-700 pb-1.5">System Portal Role</label>
              <div className="flex gap-4">
                {['Employee', 'HR_Officer', 'Admin'].map(r => (
                  <label key={r} className="flex-1 flex items-center justify-center gap-2 p-2.5 border border-gray-200 bg-white/50 hover:bg-slate-100 rounded-xl cursor-pointer">
                    <input
                      type="radio"
                      name="role"
                      value={r}
                      checked={role === r}
                      onChange={() => setRole(r as Role)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-[10px] font-bold text-gray-700">{r.replace('_', ' ')}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 pb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      checkPasswordRules(e.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 pb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="inp_reg_confirmpass"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-2.5 text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Password Rules checklist widget */}
            <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1">
                <ShieldAlert className="h-3 w-3 text-amber-500" /> Password Security Guidelines
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className={`h-3 w-3 ${rules.length ? 'text-emerald-500' : 'text-gray-300'}`} />
                  <span className={rules.length ? 'text-emerald-700' : 'text-gray-500'}>Min 8 characters</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className={`h-3 w-3 ${rules.upper ? 'text-emerald-500' : 'text-gray-300'}`} />
                  <span className={rules.upper ? 'text-emerald-700' : 'text-gray-500'}>At least 1 uppercase</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className={`h-3 w-3 ${rules.lower ? 'text-emerald-500' : 'text-gray-300'}`} />
                  <span className={rules.lower ? 'text-emerald-700' : 'text-gray-500'}>At least 1 lowercase</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className={`h-3 w-3 ${rules.number ? 'text-emerald-500' : 'text-gray-300'}`} />
                  <span className={rules.number ? 'text-emerald-700' : 'text-gray-500'}>At least 1 number</span>
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <CheckCircle2 className={`h-3 w-3 ${rules.special ? 'text-emerald-500' : 'text-gray-300'}`} />
                  <span className={rules.special ? 'text-emerald-700' : 'text-gray-500'}>At least 1 special character (!@#$%^&*)</span>
                </div>
              </div>
            </div>

            <button
              id="btn_register_submit"
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Submit Profile Application'}
            </button>

            <div className="text-center text-gray-500 pt-2 font-medium">
              Already possess an active account?{' '}
              <button
                type="button"
                id="btn_auth_login_trigger"
                onClick={() => setMode('login')}
                className="text-blue-600 hover:text-blue-700 font-bold hover:underline"
              >
                Sign In instead
              </button>
            </div>
          </form>
        )}

        {/* 3. FORGOT PASSWORD FORM */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-gray-700 pb-1.5">Corporate Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  id="inp_forgot_email"
                  type="email"
                  placeholder="john.doe@hrms.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white/50 pl-10 pr-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              id="btn_forgot_submit"
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Dispatching...' : 'Request Verification Code'}
            </button>

            <button
              type="button"
              id="btn_auth_forgot_cancel"
              onClick={() => setMode('login')}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Cancel Recovery
            </button>
          </form>
        )}

        {/* 4. RESET PASSWORD FORM */}
        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4 text-xs font-semibold">
            {receivedResetToken && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-[10px] text-amber-800 font-bold leading-relaxed">
                ℹ️ Sandbox Mail Mocking Intercepted:<br />
                A recovery code has been routed to your console. Enter code <span className="font-mono text-xs text-blue-700 bg-white px-1.5 py-0.5 rounded border border-amber-200">{receivedResetToken}</span> below.
              </div>
            )}

            <div>
              <label className="block text-gray-700 pb-1.5">Verification Code</label>
              <input
                id="inp_reset_token"
                type="text"
                placeholder="TOKEN123"
                value={resetToken}
                onChange={e => setResetToken(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white/50 px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 pb-1.5">New Secure Password</label>
              <input
                id="inp_reset_newpass"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={e => {
                  setNewPassword(e.target.value);
                  checkPasswordRules(e.target.value);
                }}
                className="w-full rounded-xl border border-gray-200 bg-white/50 px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 pb-1.5">Confirm New Password</label>
              <input
                id="inp_reset_confirmpass"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white/50 px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Password strength details */}
            <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl text-[10px] space-y-1 text-gray-500">
              <span className="font-bold text-gray-700 block mb-1">Recovery Policy Checklist</span>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`h-3 w-3 ${isPasswordValid ? 'text-emerald-500' : 'text-gray-300'}`} />
                <span>Password must fulfill all uppercase, lowercase, digit, and special char policies.</span>
              </div>
            </div>

            <button
              id="btn_reset_submit"
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Resetting Password...' : 'Save and Update Password'}
            </button>

            <button
              type="button"
              id="btn_auth_reset_cancel"
              onClick={() => setMode('login')}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
