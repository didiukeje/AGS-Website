import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, FolderOpen, Users, MessageSquare,
  ImageIcon, Settings, LogOut, Menu, X, Bell, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { label: 'Dashboard',    to: '/admin',                icon: LayoutDashboard, end: true },
  { label: 'Events',       to: '/admin/events',         icon: Calendar         },
  { label: 'Projects',     to: '/admin/projects',       icon: FolderOpen       },
  { label: 'Members',      to: '/admin/members',        icon: Users            },
  { label: 'Messages',     to: '/admin/contact',        icon: MessageSquare    },
  { label: 'Gallery',      to: '/admin/gallery',        icon: ImageIcon        },
  { label: 'Settings',     to: '/admin/settings',       icon: Settings         },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  const currentPage = navItems.find(
    (item) => item.end
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to)
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* ── Sidebar ── */}
      <>
        {/* Overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`
            fixed inset-y-0 left-0 z-30 w-64 bg-[var(--color-ags-navy)] text-white
            flex flex-col transition-transform duration-300 ease-in-out
            lg:relative lg:translate-x-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-5 border-b border-white/10 flex-shrink-0">
            <div className="flex items-center gap-3">
              <img src="/ags-logo.png" alt="AGS" className="h-8 w-auto brightness-0 invert" />
              <div className="leading-none">
                <p className="text-[10px] font-semibold tracking-widest uppercase text-blue-300">
                  Admin Panel
                </p>
                <p className="text-xs font-bold text-white">Global Shapers</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded text-blue-300 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            {navItems.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[var(--color-ags-sky)] text-white'
                      : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User info + logout */}
          <div className="p-3 border-t border-white/10 flex-shrink-0">
            <div className="flex items-center gap-3 px-3 py-2 mb-1">
              <div className="w-8 h-8 rounded-full bg-[var(--color-ags-sky)] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {admin?.full_name?.charAt(0) ?? 'A'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {admin?.full_name ?? 'Admin User'}
                </p>
                <p className="text-[10px] text-blue-300 truncate capitalize">
                  {admin?.role ?? 'superadmin'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 hover:text-white transition-colors"
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </div>
        </aside>
      </>

      {/* ── Main content ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <span className="hidden sm:inline">Admin</span>
              {currentPage && (
                <>
                  <ChevronRight size={14} className="hidden sm:inline" />
                  <span className="font-semibold text-gray-800">{currentPage.label}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
              <Bell size={19} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>
            <div className="w-8 h-8 rounded-full bg-[var(--color-ags-primary)] flex items-center justify-center text-white text-xs font-bold">
              {admin?.full_name?.charAt(0) ?? 'A'}
            </div>
          </div>
        </header>

        {/* Page outlet */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
