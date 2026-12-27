import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  Home,
  Building2,
  BookOpen,
  Users,
  GraduationCap,
  ClipboardList,
  CalendarDays,
  ScanFace,
  BarChart3,
  LogOut,
  KeyRound,
  Menu,
  X,
} from 'lucide-react';
import { ThemeToggle } from '../components/ui/ThemeToggle';

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

export function DashboardLayout() {
  const { user, photoUrl, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile drawer with Escape and lock body scroll while open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getNavItems = (): NavItem[] => {
    if (!user) return [];
    switch (user.role) {
      case 'primary_admin':
        return [
          { name: 'Dashboard', href: '/admin', icon: <Home className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Departments', href: '/admin/departments', icon: <Building2 className="w-5 h-5" aria-hidden="true" /> },
          { name: 'HODs', href: '/admin/hods', icon: <Users className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Analytics', href: '/admin/analytics', icon: <BarChart3 className="w-5 h-5" aria-hidden="true" /> },
        ];
      case 'hod':
        return [
          { name: 'Dashboard', href: '/hod', icon: <Home className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Teachers', href: '/hod/teachers', icon: <Users className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Students', href: '/hod/students', icon: <GraduationCap className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Subjects', href: '/hod/subjects', icon: <BookOpen className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Analytics', href: '/hod/analytics', icon: <BarChart3 className="w-5 h-5" aria-hidden="true" /> },
        ];
      case 'teacher':
        return [
          { name: 'Dashboard', href: '/teacher', icon: <Home className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Subjects', href: '/teacher/subjects', icon: <BookOpen className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Attendance', href: '/teacher/attendance', icon: <ClipboardList className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Analytics', href: '/teacher/analytics', icon: <BarChart3 className="w-5 h-5" aria-hidden="true" /> },
        ];
      case 'student':
        return [
          { name: 'Dashboard', href: '/student', icon: <Home className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Subjects', href: '/student/subjects', icon: <BookOpen className="w-5 h-5" aria-hidden="true" /> },
          { name: 'My Attendance', href: '/student/attendance', icon: <CalendarDays className="w-5 h-5" aria-hidden="true" /> },
          { name: 'Face ID', href: '/student/face-registration', icon: <ScanFace className="w-5 h-5" aria-hidden="true" /> },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  const homeHref =
    user?.role === 'hod'
      ? '/hod'
      : user?.role === 'teacher'
        ? '/teacher'
        : user?.role === 'student'
          ? '/student'
          : '/admin';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 shrink-0">
        <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
          Smart<span className="text-blue-400">Attend</span>
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Primary navigation" className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === homeHref}
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`shrink-0 ${isActive ? 'text-blue-300' : 'text-slate-400'}`}>
                  {item.icon}
                </span>
                <span className="ml-3">{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={user?.full_name || user?.email || 'User avatar'}
              className="h-9 w-9 rounded-full object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div
              className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-semibold text-sm text-slate-100 shrink-0"
              aria-hidden="true"
            >
              {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.full_name || user?.email}
            </p>
            <p className="text-xs text-slate-400 capitalize truncate">
              {user?.role.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex transition-colors duration-200">
      {/* Desktop Sidebar (30% structural surface against 60% canvas) */}
      <aside className="hidden lg:flex w-64 bg-slate-900 text-white flex-col shrink-0 dashboard-layout-sidebar border-r border-slate-800 sticky top-0 h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden fade-group"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[82vw] bg-slate-900 text-white border-r border-slate-800 shadow-surface-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 dashboard-layout-main">
        <header className="h-16 sticky top-0 z-20 glass-panel border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 dashboard-layout-header">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="lg:hidden text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Smart<span className="text-blue-600 dark:text-blue-400">Attend</span>
            </span>
            {user?.department_id && (
              <span className="hidden sm:inline-flex items-center whitespace-nowrap text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full font-data">
                Dept ID: {user.department_id}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" aria-hidden="true" />
            <NavLink
              to="/change-password"
              className="inline-flex items-center justify-center p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
              title="Change Password"
              aria-label="Change password"
            >
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center p-2 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60 transition-colors"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 text-slate-900 dark:text-slate-100 min-w-0">
          <div className="max-w-7xl mx-auto w-full min-w-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
