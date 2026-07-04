/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Clock,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  Shield,
  Zap,
  HelpCircle,
  MessageSquare,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Mail,
  Phone,
  Building
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string) => void;
  onSetToast: (msg: string, type: 'success' | 'error') => void;
}

export default function LandingPage({ onNavigate, onSetToast }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      onSetToast('Please fill in all contact fields.', 'error');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      onSetToast('Thank you! Your message has been dispatched to our HR experts.', 'success');
      setContactForm({ name: '', email: '', message: '' });
      setIsSubmitting(false);
    }, 1200);
  };

  const features = [
    {
      icon: Users,
      title: 'Unified Employee Registry',
      description: 'Ditch the spreadsheets. Store detailed profile photos, joining dates, addresses, emergency contacts, and active statuses under one secure roof.'
    },
    {
      icon: Clock,
      title: 'Smart Attendance Tracking',
      description: 'Seamless punch-in and punch-out system. Automatically calculates fractioned working hours and flags late arrivals past 9:00 AM.'
    },
    {
      icon: CalendarCheck,
      title: 'Intuitive Leave Planner',
      description: 'Submit sick, paid, or unpaid leaves. Let HR review, comment, and auto-populate attendance calendar rows upon approvals.'
    },
    {
      icon: CreditCard,
      title: 'Precise Payroll Ledger',
      description: 'Fully automated payslip generators calculating detailed basics, allowances, tax deductions, bonuses, and direct deposits.'
    }
  ];

  const benefits = [
    { title: 'For Administrators', desc: 'Secure role-based controls, audit trails logs, and automated onboarding workflows.' },
    { title: 'For HR Managers', desc: 'Single-click leave approval queues, instant payroll distributions, and granular activity charts.' },
    { title: 'For Employees', desc: 'Personal self-service portals, transparent payslip logs, and direct attendance punch cards.' }
  ];

  const pricingTiers = [
    {
      name: 'Starter Tier',
      price: '$4',
      sub: 'per employee / month',
      features: ['Up to 15 Employees', 'Attendance logs', 'Basic Leave Requests', 'Local Support'],
      popular: false
    },
    {
      name: 'Growth Enterprise',
      price: '$8',
      sub: 'per employee / month',
      features: ['Unlimited Employees', 'Automatic Hour Calculations', 'Role-Based Dashboards', 'Virtual Payslip generator', '24/7 Priority SLA'],
      popular: true
    },
    {
      name: 'Custom Corporate',
      price: 'Custom',
      sub: 'tailored annual plans',
      features: ['Dedicated VPC hosting', 'Custom SSO / OAuth', 'Database Audit Logs export', 'Personal Account Manager'],
      popular: false
    }
  ];

  const faqs = [
    {
      q: 'Is my personal information secure in AlignHR?',
      a: 'Absolutely. We enforce SHA-256 password hashing, secure JSON Web Token (JWT) request headers, role validation guards on every REST API, and structured database log auditing.'
    },
    {
      q: 'How are late arrivals and working hours computed?',
      a: 'The system logs check-in times. Any punch-in registered past 09:00 AM is flagged as late. Working hours are calculated automatically based on checkout timestamps, updating status to "Half Day" if under 4 hours.'
    },
    {
      q: 'Can employees view other employees salaries?',
      a: 'No. Our strict Role-Based Access Control (RBAC) masks all salaries and payroll details from normal employees. Only designated HR Officers and System Admins possess payroll rights.'
    }
  ];

  return (
    <div className="min-h-screen glass-background text-slate-900 font-sans relative">
      {/* Ambient Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glass-glow-indigo pointer-events-none z-0" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full glass-glow-teal pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[10%] w-[40%] h-[40%] rounded-full glass-glow-pink pointer-events-none z-0" />

      {/* Header / Navbar */}
      <nav className="sticky top-0 z-50 glass-navbar relative">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-base shadow-md shadow-indigo-500/10">
              H
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Hello HRMS
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              id="btn_landing_login_nav"
              onClick={() => onNavigate('login')}
              className="text-sm font-semibold text-gray-600 hover:text-gray-900"
            >
              Sign In
            </button>
            <button
              id="btn_landing_register_nav"
              onClick={() => onNavigate('register')}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/15 hover:bg-indigo-700 transition-all duration-200"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 lg:items-center relative z-10">
          {/* Left Column: text */}
          <div className="space-y-6 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-100">
              <Sparkles className="h-3 w-3 text-indigo-600 animate-pulse" />
              SaaS HR Management Redefined
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl font-display">
              Every Workday, <br />
              <span className="bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Perfectly Aligned
              </span>
            </h1>
            <p className="text-base text-gray-600 leading-relaxed">
              Optimize your workforce productivity, simplify attendance tracking, manage leaves instantly, and deliver perfect payroll — all in one modern, elegant HRMS dashboard built for ambitious teams.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                id="btn_hero_register"
                onClick={() => onNavigate('register')}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all duration-200 group"
              >
                Start Free Trial
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                id="btn_hero_login"
                onClick={() => onNavigate('login')}
                className="rounded-xl border border-white/80 bg-white/50 backdrop-blur-md px-6 py-3.5 text-sm font-bold text-gray-700 hover:bg-white/80 hover:text-gray-900 transition-all duration-200 shadow-sm"
              >
                Demo Employee Portal
              </button>
            </div>
          </div>

          {/* Right Column: Beautiful Interactive glass mockup */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-indigo-500 to-pink-500 opacity-20 blur-2xl" />
            <div className="relative rounded-3xl glass-panel p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/20">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-400" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-mono text-slate-500">alignhr_dashboard_mockup.json</span>
              </div>

              {/* Grid Content Mock */}
              <div className="grid gap-4 pt-4 text-xs font-semibold text-slate-700">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wide">Total Present</p>
                    <p className="text-2xl font-bold text-indigo-700 mt-1">94%</p>
                    <p className="text-[10px] text-emerald-600 mt-1">● +2.4% vs last week</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-wide">Pending Leaves</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">3 Requests</p>
                    <p className="text-[10px] text-amber-600 mt-1">● Requires approval</p>
                  </div>
                </div>

                <div className="rounded-2xl glass-panel p-4">
                  <div className="flex justify-between items-center pb-2 border-b border-white/20">
                    <span className="text-slate-800 text-[11px] font-bold">Monthly Payroll Ledger</span>
                    <span className="text-[10px] text-slate-500">June 2026</span>
                  </div>
                  <div className="space-y-2 pt-2.5">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Basic Salary</span>
                      <span className="font-mono text-slate-800">$7,916.67</span>
                    </div>
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Housing Allowance</span>
                      <span className="font-mono text-slate-800">+$950.00</span>
                    </div>
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>Tax Deductions</span>
                      <span className="font-mono text-rose-600">-$320.00</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-white/40 pt-2 font-bold text-slate-800">
                      <span>Net Transfer</span>
                      <span className="font-mono text-indigo-600 text-[12px]">$8,546.67</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="py-20 lg:py-24 relative">
        <div className="mx-auto max-w-7xl px-6 relative z-10">
          <div className="mx-auto max-w-3xl text-center space-y-4 pb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl font-display">
              Powering Every Aspect of Modern HR
            </h2>
            <p className="text-base text-gray-600">
              AlignHR bundles enterprise capabilities into a stunning, responsive, role-based workforce platform.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-3xl glass-panel glass-panel-hover p-6 group"
                >
                  <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 transition-colors duration-200 group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-950 text-base">{feat.title}</h3>
                  <p className="mt-2 text-xs text-gray-500 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About & Benefits Row */}
      <section className="py-20 lg:py-24 overflow-hidden relative">
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 lg:items-center relative z-10">
          <div className="relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-indigo-400/15 blur-3xl" />
            <div className="relative rounded-3xl glass-panel p-6 shadow-xl">
              <h3 className="text-sm font-extrabold text-slate-950 pb-4 border-b border-white/20 uppercase tracking-wider">Enterprise Trust Metrics</h3>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="text-center p-4 rounded-2xl bg-white/40 border border-white/30">
                  <span className="text-3xl font-black text-indigo-600">10x</span>
                  <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">Faster Onboarding</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-white/40 border border-white/30">
                  <span className="text-3xl font-black text-indigo-600">99.9%</span>
                  <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">Payroll Precision</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-white/40 border border-white/30">
                  <span className="text-3xl font-black text-indigo-600">12k+</span>
                  <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">Active Seats</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-white/40 border border-white/30">
                  <span className="text-3xl font-black text-indigo-600">4.9/5</span>
                  <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase tracking-wider">G2 Crowd Score</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 font-display">
              Simplify Onboarding and Daily Workflows
            </h2>
            <p className="text-base text-gray-600 leading-relaxed">
              Our architecture provides localized file-backed secure databases, immediate in-app notifications, and visual indicators. All components are responsive and built with premium modern styling.
            </p>
            <div className="space-y-4 pt-2">
              {benefits.map((b, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                    <ChevronRight className="h-3 w-3" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-950 text-sm">{b.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Demonstration */}
      <section className="py-20 lg:py-24 relative">
        <div className="mx-auto max-w-7xl px-6 relative z-10">
          <div className="mx-auto max-w-3xl text-center space-y-4 pb-16">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl font-display">
              Flexible Pricing Built to Scale
            </h2>
            <p className="text-base text-gray-600">
              Select an option that works best for your team. All options include a 14-day trial period.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {pricingTiers.map((tier, idx) => (
              <div
                key={idx}
                className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 border ${
                  tier.popular
                    ? 'border-indigo-500 bg-white/70 backdrop-blur-md shadow-2xl shadow-indigo-500/10 md:-translate-y-2'
                    : 'glass-panel'
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 right-6 rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider shadow-lg shadow-indigo-500/20">
                    Most Popular
                  </span>
                )}
                <div>
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide">{tier.name}</h4>
                  <div className="flex items-baseline gap-1 mt-3">
                    <span className="text-3xl font-extrabold text-slate-950">{tier.price}</span>
                    <span className="text-xs text-gray-400">{tier.sub}</span>
                  </div>
                  <ul className="space-y-3 pt-6 border-t border-white/20 mt-6">
                    {tier.features.map((f, i) => (
                      <li key={i} className="flex gap-2.5 text-xs text-slate-600">
                        <span className="text-indigo-600 font-extrabold shrink-0">✓</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  id={`btn_pricing_select_${idx}`}
                  onClick={() => onNavigate('register')}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold transition-all duration-200 mt-8 ${
                    tier.popular
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-500/10'
                      : 'bg-white/40 border border-white/80 text-slate-700 hover:bg-white/80 hover:text-slate-950'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accordion FAQ */}
      <section className="py-20 lg:py-24 relative">
        <div className="mx-auto max-w-3xl px-6 relative z-10">
          <div className="text-center space-y-4 pb-12">
            <HelpCircle className="h-8 w-8 text-indigo-600 mx-auto" />
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 font-display">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3 border-t border-white/20 pt-6">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl glass-panel transition-all overflow-hidden"
              >
                <button
                  id={`btn_faq_accordion_${idx}`}
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between p-4 font-bold text-slate-950 text-sm hover:bg-white/40 text-left"
                >
                  <span>{faq.q}</span>
                  <span className="text-indigo-600 font-mono text-base">{activeFaq === idx ? '−' : '+'}</span>
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-white/20 pt-2.5 bg-white/10">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section id="landing_contact" className="bg-slate-950 text-white py-20 lg:py-24 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="mx-auto max-w-7xl px-6 grid gap-12 lg:grid-cols-2 relative z-10">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/20">
              <MessageSquare className="h-3 w-3" />
              HR Support Center
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl font-display">
              Ready to Align Your Organization?
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Have questions about deploying AlignHR, setting custom roles, or migrating spreadsheet logs? Speak with our integration consultants. We typically reply in under 2 hours.
            </p>
            <div className="space-y-4 pt-4 text-xs text-slate-300 font-semibold">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-indigo-400" />
                <span>support@alignhr.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-indigo-400" />
                <span>+1 (800) 555-ALIGN</span>
              </div>
              <div className="flex items-center gap-3">
                <Building className="h-4 w-4 text-indigo-400" />
                <span>One Infinite Loop, Cupertino, CA</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
            <h3 className="font-extrabold text-sm pb-4 border-b border-white/5">Send a Message</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4 pt-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-400 pb-1.5">Full Name</label>
                <input
                  id="inp_contact_name"
                  type="text"
                  placeholder="Arthur Dent"
                  value={contactForm.name}
                  onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 pb-1.5">Corporate Email</label>
                <input
                  id="inp_contact_email"
                  type="email"
                  placeholder="arthur@guide.com"
                  value={contactForm.email}
                  onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 pb-1.5">How can we assist you?</label>
                <textarea
                  id="inp_contact_message"
                  rows={4}
                  placeholder="Describe your organizational size and requirements..."
                  value={contactForm.message}
                  onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                id="btn_contact_submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all disabled:opacity-50 duration-200"
              >
                {isSubmitting ? 'Sending Request...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-white/5 text-slate-500 text-xs py-12">
        <div className="mx-auto max-w-7xl px-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              AlignHR
            </span>
            <p className="text-[11px] leading-relaxed">
              Automating Human Resource Management for modern ambitious organizations. Every workday, perfectly aligned.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-300 pb-3">Modules</h4>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#" className="hover:text-white transition-colors">Employee Database</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Punch Card Attendance</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Leave Review Boards</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Payroll Processing</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-300 pb-3">Legal</h4>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security Certifications</a></li>
              <li><a href="#" className="hover:text-white transition-colors">GDPR SLA Compliance</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-300 pb-3">HQ Location</h4>
            <p className="text-[11px] leading-relaxed">
              AlignHR Operations Inc.<br />
              100 Silicon Way, Suite 400<br />
              San Francisco, CA 94107
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 pt-8 mt-8 border-t border-white/5 flex flex-wrap justify-between gap-4 text-[11px]">
          <span>© 2026 AlignHR. All rights reserved. Registered trademark.</span>
          <span>Crafted for high-performance scale.</span>
        </div>
      </footer>
    </div>
  );
}
