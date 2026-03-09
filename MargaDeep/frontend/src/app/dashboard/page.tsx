"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import {
  GraduationCap, LayoutDashboard, Settings, LogOut, Plus,
  Globe, ChartNoAxesCombined as ChartIcon, Search, Bell,
  Users, ArrowRight, Calendar, Clock, Target,
  CheckCircle2, Zap, AlertTriangle, X, Menu, Sparkles,
  FileText, ShieldCheck, Loader2, Briefcase,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import PDFExportButton from '@/components/PDFExportButton';
import CSVExportButton from '@/components/CSVExportButton';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import ExcelExportButton from '@/components/ExcelExportButton';
import ApplicationsTable from '@/components/ApplicationsTable';
import ApplicationsCardView from '@/components/ApplicationsCardView';
import SupervisorCRM from '@/components/SupervisorCRM';
import ViewToggle from '@/components/ViewToggle';
import { daysUntil } from '@/lib/deadline';
import LinkSaver from '@/components/LinkSaver';
import DocumentLinksBoard from '@/components/DocumentLinksBoard';
import JobsBoard from '@/components/JobsBoard';
import ProjectsBoard from '@/components/ProjectsBoard';
import PhDApplicationsBoard from '@/components/PhDApplicationsBoard';
import JobExplorer from '@/components/JobExplorer';
import SettingsPanel from '@/app/settings/page';

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userTier, setUserTier] = useState('Free');
  const [userName, setUserName] = useState('');
  const [applications, setApplications] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appsViewMode, setAppsViewMode] = useState<'card' | 'table'>('table');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('All Countries');
  const [phdTriggerAdd, setPhdTriggerAdd] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [appsRes, userRes, statsRes] = await Promise.all([
          api.get('applications'),
          api.get('users/me'),
          api.get('dashboard/stats').catch(() => ({ data: null })),
        ]);

        setApplications(appsRes.data);
        setIsAdmin(userRes.data.is_admin);
        setUserTier(userRes.data.tier || 'Free');
        setUserName(userRes.data.email?.split('@')[0] || 'Applicant');
        setDashboardStats(statsRes.data);
      } catch (err) {
        console.error("Failed to fetch data", err);
        if ((err as any).response?.status === 401) {
          router.push('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const urgentApps = useMemo(() => {
    return applications.filter(app => {
      const days = daysUntil(app.deadline);
      return days !== null && days >= 0 && days <= 7;
    });
  }, [applications]);

  const sortedApplications = useMemo(() => {
    return [...applications].sort((a, b) => {
      const daysA = daysUntil(a.deadline) ?? 9999;
      const daysB = daysUntil(b.deadline) ?? 9999;
      return daysA - daysB;
    });
  }, [applications]);

  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      await api.patch(`applications/${id}`, { status });
      setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    } catch (err) {
      console.error('Status update failed', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin" style={{ color: 'var(--primary)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Loading your command center...</span>
        </div>
      </div>
    );
  }

  const stats = dashboardStats;

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard' },
    { icon: GraduationCap, label: 'Academic Applications', category: 'PhD' },
    { icon: Globe, label: 'Jobs' },
    { icon: Briefcase, label: 'Projects' },
    { icon: Zap, label: 'Link Saver' },
    { icon: FileText, label: 'My Documents' },
    { icon: Users, label: 'Supervisors' },
    { icon: ChartIcon, label: 'Analytics' },
  ];

  const renderCommandCenter = () => (
    <>
      {/* 🚨 Urgency Banner */}
      {urgentApps.length > 0 && (
        <div
          className="mb-6 p-4 rounded-2xl cursor-pointer transition-all group"
          style={{
            background: 'linear-gradient(to right, var(--badge-critical-bg), transparent)',
            border: '1px solid var(--badge-critical-border)',
          }}
          onClick={() => setActiveTab('Applications')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--badge-critical-bg)' }}>
                <AlertTriangle className="w-5 h-5 animate-pulse" style={{ color: 'var(--badge-critical-text)' }} />
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: 'var(--badge-critical-text)' }}>
                  🚨 {urgentApps.length} application{urgentApps.length > 1 ? 's' : ''} closing within 7 days
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {urgentApps.slice(0, 2).map(a => a.title).join(', ')}
                  {urgentApps.length > 2 && ` +${urgentApps.length - 2} more`}
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" style={{ color: 'var(--badge-critical-text)' }} />
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Deadlines This Week"
          value={stats?.upcoming_deadlines?.length?.toString() || '0'}
          icon={AlertTriangle}
          color="var(--badge-critical-text)"
          subtitle={stats?.upcoming_deadlines?.[0]?.title ? `Next: ${stats.upcoming_deadlines[0].title}` : 'All clear'}
        />
        <StatCard
          label="Incomplete Apps"
          value={stats?.incomplete_apps_count?.toString() || '0'}
          icon={Target}
          color="var(--badge-urgent-text)"
          subtitle={`of ${stats?.total_applications || 0} total`}
        />
        <StatCard
          label="Awaiting Response"
          value={stats?.supervisor_stats?.awaiting_response?.toString() || '0'}
          icon={Clock}
          color="var(--primary)"
          subtitle={`${stats?.supervisor_stats?.follow_ups_due || 0} follow-ups due`}
        />
        <StatCard
          label="Avg. Completion"
          value={`${stats?.avg_completion_pct || 0}%`}
          icon={CheckCircle2}
          color="var(--badge-safe-text)"
          subtitle={`${stats?.document_stats?.ready || 0}/${stats?.document_stats?.total || 0} docs ready`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Deadlines & Priorities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Critical Deadlines (≤ 7 days) */}
          {urgentApps.length > 0 && (
            <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--badge-critical-border)' }}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--badge-critical-text)' }}>
                  🔥 Critical Deadlines
                </h2>
                <span className="text-[10px] font-bold px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--badge-critical-bg)', color: 'var(--badge-critical-text)' }}>
                  {urgentApps.length} urgent
                </span>
              </div>
              <div className="space-y-3">
                {urgentApps.map((app, i) => {
                  const days = daysUntil(app.deadline);
                  return (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl transition-colors cursor-pointer"
                      style={{ border: '1px solid var(--badge-critical-border)', backgroundColor: 'var(--badge-critical-bg)' }}
                      onClick={() => setActiveTab('Applications')}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-1 h-10 rounded-full" style={{ backgroundColor: 'var(--badge-critical-text)' }} />
                        <div>
                          <p className="font-bold text-sm">{app.title}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{app.category} • {app.deadline}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-full animate-pulse" style={{ backgroundColor: 'var(--badge-critical-bg)', color: 'var(--badge-critical-text)' }}>
                        {days === 0 ? 'TODAY!' : `${days}d left`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upcoming Deadlines */}
          <div className="rounded-2xl p-6 theme-card-container">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Calendar className="w-5 h-5" style={{ color: 'var(--badge-critical-text)' }} />
                Upcoming Deadlines
              </h2>
              <button
                onClick={() => setActiveTab('Applications')}
                className="text-xs font-bold hover:underline"
                style={{ color: 'var(--primary)' }}
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {stats?.upcoming_deadlines?.length > 0 ? (
                stats.upcoming_deadlines.slice(0, 5).map((d: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{
                    border: `1px solid ${d.urgent ? 'var(--badge-critical-border)' : 'var(--border-color)'}`,
                    backgroundColor: d.urgent ? 'var(--badge-critical-bg)' : 'transparent',
                  }}>
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-10 rounded-full" style={{ backgroundColor: d.urgent ? 'var(--badge-critical-text)' : 'var(--border-color)' }} />
                      <div>
                        <p className="font-bold text-sm">{d.title}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.category} • {d.deadline}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full`} style={{
                      backgroundColor: d.urgent ? 'var(--badge-critical-bg)' : 'var(--bg-tertiary)',
                      color: d.urgent ? 'var(--badge-critical-text)' : 'var(--text-secondary)',
                    }}>
                      {d.days_left === 0 ? 'TODAY' : `${d.days_left}d left`}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 px-4 rounded-3xl flex flex-col items-center justify-center bg-emerald-500/5 border border-emerald-500/10 shadow-inner">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-3 shadow-sm">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h3 className="text-sm font-black text-emerald-400 mb-1 uppercase tracking-widest">All clear</h3>
                  <p className="text-xs font-semibold text-emerald-500/70">No deadlines in the next 7 days</p>
                </div>
              )}
            </div>
          </div>

          {/* Weekly Action Priorities */}
          <div className="rounded-2xl p-6 theme-card-container">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" style={{ color: 'var(--badge-urgent-text)' }} />
              Weekly Action Priorities
            </h2>
            <div className="space-y-2">
              {stats?.weekly_priorities?.length > 0 ? (
                stats.weekly_priorities.map((p: string, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
                    <span className="text-sm">{p}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 px-4 rounded-3xl flex flex-col items-center justify-center bg-blue-500/5 border border-blue-500/10 shadow-inner">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-3 shadow-sm">
                    <Sparkles className="w-6 h-6 text-blue-500" />
                  </div>
                  <h3 className="text-sm font-black text-blue-400 mb-1 uppercase tracking-widest">Inbox Zero</h3>
                  <p className="text-xs font-semibold text-blue-500/70">All caught up! Nothing urgent this week.</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Applications */}
          <div className="rounded-2xl p-6 theme-card-container">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Recent Applications</h2>
              <button
                onClick={() => setActiveTab('Applications')}
                className="text-xs font-bold hover:underline"
                style={{ color: 'var(--primary)' }}
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {applications.slice(0, 4).map((app, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl transition-colors theme-card-container">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary-soft)' }}>
                      <GraduationCap className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{app.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{app.category} • {app.status}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold`} style={{
                    backgroundColor: app.priority === 'High' ? 'var(--badge-critical-bg)' : app.priority === 'Low' ? 'var(--badge-safe-bg)' : 'var(--badge-urgent-bg)',
                    color: app.priority === 'High' ? 'var(--badge-critical-text)' : app.priority === 'Low' ? 'var(--badge-safe-text)' : 'var(--badge-urgent-text)',
                  }}>
                    {app.priority}
                  </span>
                </div>
              ))}
              {applications.length === 0 && (
                <div className="text-center py-12 px-6 rounded-3xl flex flex-col items-center justify-center" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px dashed var(--border-color)' }}>
                  <div className="w-16 h-16 bg-blue-500/10 rounded-3xl flex items-center justify-center mb-4 shadow-inner">
                    <GraduationCap className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className="text-lg font-black text-white mb-2 tracking-tight">Zero Applications Yet</h3>
                  <p className="text-sm text-zinc-500 mb-6 max-w-xs mx-auto font-medium">
                    Your journey starts here. Add your first application to unlock analytics and automated tracking.
                  </p>
                  <button
                    onClick={() => setPhdTriggerAdd(prev => prev + 1)}
                    className="bg-blue-600 hover:bg-white hover:text-blue-600 text-white font-black py-3 px-8 rounded-2xl transition-all shadow-xl shadow-blue-500/20 text-sm uppercase tracking-wider"
                  >
                    Start Tracking
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right — Sidebar Widgets */}
        <div className="space-y-6">
          {/* Document Readiness */}
          <div className="rounded-2xl p-6 theme-card-container">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              Document Readiness
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
                <span className="text-sm font-bold" style={{
                  color: (stats?.avg_completion_pct || 0) >= 80 ? 'var(--badge-safe-text)' :
                    (stats?.avg_completion_pct || 0) >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)',
                }}>
                  {stats?.avg_completion_pct || 0}%
                </span>
              </div>
              <div className="w-full rounded-full h-2" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${stats?.avg_completion_pct || 0}%`,
                    backgroundColor: (stats?.avg_completion_pct || 0) >= 80 ? 'var(--badge-safe-text)' :
                      (stats?.avg_completion_pct || 0) >= 50 ? 'var(--badge-urgent-text)' : 'var(--badge-critical-text)',
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="text-center p-2 rounded-lg" style={{ backgroundColor: 'var(--badge-safe-bg)', border: '1px solid var(--badge-safe-border)' }}>
                  <p className="text-lg font-bold" style={{ color: 'var(--badge-safe-text)' }}>{stats?.document_stats?.ready || 0}</p>
                  <p className="text-[10px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Ready</p>
                </div>
                <div className="text-center p-2 rounded-lg" style={{ backgroundColor: 'var(--badge-urgent-bg)', border: '1px solid var(--badge-urgent-border)' }}>
                  <p className="text-lg font-bold" style={{ color: 'var(--badge-urgent-text)' }}>
                    {(stats?.document_stats?.total || 0) - (stats?.document_stats?.ready || 0) - (stats?.document_stats?.missing || 0)}
                  </p>
                  <p className="text-[10px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Pending</p>
                </div>
                <div className="text-center p-2 rounded-lg" style={{ backgroundColor: 'var(--badge-critical-bg)', border: '1px solid var(--badge-critical-border)' }}>
                  <p className="text-lg font-bold" style={{ color: 'var(--badge-critical-text)' }}>{stats?.document_stats?.missing || 0}</p>
                  <p className="text-[10px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Missing</p>
                </div>
              </div>
            </div>
          </div>

          {/* Supervisor Status */}
          <div className="rounded-2xl p-6 theme-card-container">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              Supervisor Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total Supervisors</span>
                <span className="font-bold">{stats?.supervisor_stats?.total || 0}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--badge-urgent-bg)' }}>
                <span className="text-sm" style={{ color: 'var(--badge-urgent-text)' }}>Awaiting Response</span>
                <span className="font-bold" style={{ color: 'var(--badge-urgent-text)' }}>{stats?.supervisor_stats?.awaiting_response || 0}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg" style={{ backgroundColor: 'var(--badge-critical-bg)' }}>
                <span className="text-sm" style={{ color: 'var(--badge-critical-text)' }}>Follow-ups Due</span>
                <span className="font-bold" style={{ color: 'var(--badge-critical-text)' }}>{stats?.supervisor_stats?.follow_ups_due || 0}</span>
              </div>
              <button
                onClick={() => setActiveTab('Supervisors')}
                className="w-full text-center py-2 text-xs font-bold transition-colors"
                style={{ color: 'var(--primary)' }}
              >
                Open Supervisor CRM →
              </button>
            </div>
          </div>

          {/* Upcoming Interviews */}
          <div className="rounded-2xl p-6 theme-card-container">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              🎤 Upcoming Interviews
            </h2>
            <div className="space-y-3">
              {stats?.upcoming_interviews?.length > 0 ? (
                stats.upcoming_interviews.map((iv: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ border: '1px solid var(--primary-border)', backgroundColor: 'var(--primary-soft)' }}>
                    <div>
                      <p className="font-bold text-sm">{iv.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{iv.interview_date}</p>
                    </div>
                    <span className="text-xs font-bold" style={{ color: 'var(--primary)' }}>
                      {iv.days_until === 0 ? 'Today!' : `${iv.days_until}d`}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm py-4" style={{ color: 'var(--text-muted)' }}>No interviews scheduled</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col p-4 relative transition-all duration-300 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}
        style={{ borderRight: '1px solid var(--border-color)', backgroundColor: 'var(--sidebar-bg)' }}
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-8 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ backgroundColor: 'var(--primary)', color: 'white', boxShadow: 'var(--shadow-md)' }}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center justify-center px-2 mb-4">
          <div className="logo-ribbon">
            <img src="/logo.png" alt="PhD Application OS" className={`${sidebarCollapsed ? 'h-10' : 'h-24'} w-auto transition-all`} />
          </div>
        </div>

        {!sidebarCollapsed && (
          <div className="px-3 py-2 mb-4 rounded-xl" style={{ backgroundColor: 'var(--primary-soft)', border: '1px solid var(--primary-border)' }}>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--primary)' }}>PhD Application OS</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>Command Center</p>
          </div>
        )}

        <nav className="flex-1 space-y-1">
          {sidebarItems.map((item: any) => (
            <SidebarItem
              key={item.label}
              icon={item.icon}
              label={item.label}
              active={activeTab === item.label}
              collapsed={sidebarCollapsed}
              onClick={() => item.href ? router.push(item.href) : setActiveTab(item.label)}
            />
          ))}
        </nav>

        <div className="pt-4 space-y-1" style={{ borderTop: '1px solid var(--border-color)' }}>
          {userTier === 'Free' && !sidebarCollapsed && (
            <button
              onClick={() => router.push('/premium')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-4 group transition-all"
              style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" style={{ fill: 'var(--primary)' }} />
              <span className="font-bold text-sm tracking-tight text-left">Upgrade to Pro</span>
              <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}

          {isAdmin && (
            <>
              {!sidebarCollapsed && <div className="pt-4 pb-2 text-xs font-semibold uppercase tracking-wider px-4" style={{ color: 'var(--text-muted)' }}>Admin</div>}
              <SidebarItem
                icon={ShieldCheck}
                label="Control Panel"
                collapsed={sidebarCollapsed}
                onClick={() => router.push('/thedondrubo')}
              />
            </>
          )}

          <SidebarItem
            icon={Settings}
            label="Settings"
            active={activeTab === 'Settings'}
            collapsed={sidebarCollapsed}
            onClick={() => setActiveTab('Settings')}
          />
          <SidebarItem
            icon={LogOut}
            label="Logout"
            color="var(--badge-critical-text)"
            collapsed={sidebarCollapsed}
            onClick={() => {
              Cookies.remove('token');
              router.push('/login');
            }}
          />
        </div>

        {!sidebarCollapsed && (
          <div className="mt-auto pt-6" style={{ borderTop: '1px solid var(--border-color)' }}>
            <div className="flex items-center justify-center">
              <ThemeSwitcher />
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 px-4 py-3 flex items-center justify-between" style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="flex items-center gap-2">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="text-sm font-bold">PhD Application OS</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <button
            onClick={() => router.push('/universities/new')}
            className="text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-black/80 z-40 pt-16">
          <div className="w-64 h-full p-4 space-y-1" style={{ backgroundColor: 'var(--bg-primary)', borderRight: '1px solid var(--border-color)' }}>
            {sidebarItems.map((item: any) => (
              <SidebarItem
                key={item.label}
                icon={item.icon}
                label={item.label}
                active={activeTab === item.label}
                onClick={() => { item.href ? router.push(item.href) : setActiveTab(item.label); setMobileMenuOpen(false); }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 mt-14 md:mt-0">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">
              {activeTab === 'Command Center' ? `Welcome, ${userName}` : activeTab}
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {activeTab === 'Command Center' ? 'Your PhD application command center.' :
                activeTab === 'Applications' ? 'Track and manage all your applications.' :
                  activeTab === 'Supervisors' ? 'Manage your supervisor connections.' :
                    activeTab === 'Job Explorer' ? 'Discover curated companies, recruiters, and job boards.' :
                      activeTab === 'Settings' ? 'Manage notifications, templates, and account settings.' :
                        'Application analytics and insights.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'Applications' && (
              <ViewToggle
                storageKey="apps_view"
                defaultView="table"
                onChange={(v) => setAppsViewMode(v)}
              />
            )}

            <div className="relative hidden md:block group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
              <input
                id="global-search"
                type="text"
                placeholder="Search applications..."
                className="rounded-2xl py-2.5 pl-10 pr-16 text-sm outline-none ring-2 w-72 bg-[#18181b] border border-[#27272a] focus:border-blue-500 focus:ring-blue-500/20 transition-all text-white placeholder:text-zinc-600 font-medium shadow-inner"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    router.push(`/search?q=${(e.target as HTMLInputElement).value}`);
                  }
                }}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none opacity-60 group-focus-within:opacity-100 transition-opacity">
                <kbd className="inline-block px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-400 bg-zinc-800 border border-zinc-700 rounded shadow-sm">⌘</kbd>
                <kbd className="inline-block px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-400 bg-zinc-800 border border-zinc-700 rounded shadow-sm">K</kbd>
              </div>
            </div>
            {activeTab === 'Academic Applications' && (
              <button
                onClick={() => setPhdTriggerAdd(prev => prev + 1)}
                className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Application
              </button>
            )}
            <button className="p-2 rounded-full transition-colors theme-card-container">
              <Bell className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
            </button>

            <div className="hidden md:flex items-center gap-2">
              <ThemeSwitcher />
              <PDFExportButton applications={applications} userName={userName} />
              <CSVExportButton applications={applications} />
              <ExcelExportButton applications={applications} />
            </div>

          </div>
        </header>

        {/* Content Tabs */}
        {activeTab === 'Dashboard' && renderCommandCenter()}

        {/* Categorized Applications */}
        {sidebarItems.find(item => item.label === activeTab)?.category && (() => {
          const currentCat = sidebarItems.find(item => item.label === activeTab)?.category;
          const catApps = sortedApplications.filter(app =>
            currentCat === 'PhD'
              ? (app.category === 'PhD' || app.category === 'MSc')
              : app.category === currentCat
          );
          const uniqueCountries = ['All Countries', ...Array.from(new Set(catApps.map(a => a.country).filter(Boolean)))];
          const filteredApps = selectedCountry === 'All Countries'
            ? catApps
            : catApps.filter(a => a.country === selectedCountry);

          if (currentCat === 'PhD') {
            return (
              <div className="transition-all duration-300 ease-in-out">
                <div className="mb-4 flex flex-col md:flex-row md:justify-end md:items-center gap-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 w-full md:w-auto">
                    <select
                      value={selectedCountry}
                      onChange={(e) => setSelectedCountry(e.target.value)}
                      className="px-3 py-1.5 rounded-lg text-sm theme-input cursor-pointer font-medium w-full md:w-auto"
                      style={{ border: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)', color: 'var(--text-secondary)' }}
                    >
                      {uniqueCountries.map(c => (
                        <option key={c as string} value={c as string}>{c as string}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <PhDApplicationsBoard
                  applications={filteredApps}
                  triggerAdd={phdTriggerAdd}
                  onRefresh={() => {
                    const fetchData = async () => {
                      try {
                        const appsRes = await api.get('applications');
                        setApplications(appsRes.data);
                      } catch (err) {
                        console.error('Failed to refresh', err);
                      }
                    };
                    fetchData();
                  }}
                />
              </div>
            );
          }
          return null; // Fallback for other categories if needed
        })()}

        {activeTab === 'Jobs' && (
          <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <JobsBoard />
          </div>
        )}

        {activeTab === 'Projects' && (
          <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ProjectsBoard />
          </div>
        )}

        {activeTab === 'Link Saver' && (
          <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <LinkSaver />
          </div>
        )}

        {activeTab === 'My Documents' && (
          <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <DocumentLinksBoard />
          </div>
        )}

        {activeTab === 'Supervisors' && <SupervisorCRM />}
        {activeTab === 'Analytics' && <AnalyticsDashboard data={applications} />}
        {activeTab === 'Settings' && <SettingsPanel />}
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, subtitle }: any) {
  return (
    <div className="rounded-2xl p-5 transition-all theme-card-container">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `color-mix(in srgb, ${color}, transparent 85%)` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold mb-0.5">{value}</p>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      {subtitle && <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick, color, collapsed }: any) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`w-full flex items-center rounded-xl text-sm font-medium transition-all ${collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5'}`}
      style={{
        backgroundColor: active ? 'var(--primary-soft)' : 'transparent',
        color: active ? 'var(--primary)' : (color || 'var(--text-secondary)'),
        fontWeight: active ? 700 : 500,
      }}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}
