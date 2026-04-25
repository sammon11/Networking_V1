import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Briefcase, Users, Mail, BookOpen, LogOut, LayoutGrid } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard/tracker', icon: LayoutGrid, label: 'Tracker', color: 'sky' },
  { to: '/dashboard/people-finder', icon: Users, label: 'People Finder', color: 'teal' },
  { to: '/dashboard/email-generator', icon: Mail, label: 'Email Gen', color: 'blue' },
  { to: '/dashboard/prep-kit', icon: BookOpen, label: 'Prep Kit', color: 'emerald' },
];

export default function DashboardLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/auth/login');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white/[0.02] backdrop-blur-xl border-r border-white/[0.05] flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/30">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">Runway</span>
          </div>
          <p className="text-slate-500 text-xs mt-1">Job search CRM</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider px-2 mb-4">Navigation</p>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500/20 to-blue-500/10 text-sky-300 border border-sky-500/30 shadow-lg shadow-sky-500/10'
                    : 'text-slate-400 hover:text-slate-300 hover:bg-white/[0.05]'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Divider */}
        <div className="px-4 my-4 border-t border-white/[0.05]"></div>

        {/* User section */}
        <div className="px-4 py-4">
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 mb-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-2">Account</p>
            <p className="text-slate-200 text-xs font-medium truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200 border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
