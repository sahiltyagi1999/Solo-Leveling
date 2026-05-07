import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { getXPProgress, getLevelTitle } from '../../utils/xp.utils';
import {
  HomeIcon, ClipboardDocumentListIcon, ChartBarIcon,
  SparklesIcon, TrophyIcon, UserIcon, ArrowRightOnRectangleIcon,
  BeakerIcon, HeartIcon, SunIcon, MoonIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', label: 'Home',     Icon: HomeIcon },
  { to: '/plans',    label: 'Plans',    Icon: ClipboardDocumentListIcon },
  { to: '/workout',  label: 'Workout',  Icon: SparklesIcon },
  { to: '/progress', label: 'Progress', Icon: ChartBarIcon },
  { to: '/diet',     label: 'Diet',     Icon: HeartIcon },
  { to: '/goals',    label: 'Goals',    Icon: TrophyIcon },
  { to: '/ai',       label: 'Ask',      Icon: BeakerIcon },
  { to: '/profile',  label: 'Profile',  Icon: UserIcon },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();
  const xpData = user ? getXPProgress(user.xp) : null;
  const levelTitle = user ? getLevelTitle(user.level) : '';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/');
  };

  const sidebarBg  = isDark ? '#0e0e18' : '#ffffff';
  const sidebarBdr = isDark ? '#1e1e2e' : '#e2e8f0';
  const cardBg     = isDark ? '#12121a' : '#f5f5fa';
  const cardBdr    = isDark ? '#1e1e2e' : '#e2e8f0';
  const nameClr    = isDark ? '#ffffff' : '#111827';
  const xpBg       = isDark ? '#1e1e2e' : '#e2e8f0';
  const xpSubClr   = isDark ? '#4b4b6b' : '#9ca3af';
  const inactiveClr = isDark ? 'text-gray-500 hover:text-gray-200 hover:bg-[#1a1a27]' : 'text-gray-400 hover:text-gray-800 hover:bg-gray-100';
  const logoutClr  = isDark ? 'text-gray-600 hover:text-red-400 hover:bg-[#1a1a27]' : 'text-gray-400 hover:text-red-500 hover:bg-red-50';
  const toggleBg   = isDark ? 'bg-[#1e1e2e] hover:bg-[#2a2a3e] text-yellow-400' : 'bg-gray-100 hover:bg-gray-200 text-purple-600';
  const mobileBg   = isDark ? '#0e0e18' : '#ffffff';
  const mobileBdr  = isDark ? '#1e1e2e' : '#e2e8f0';

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        style={{ background: sidebarBg, borderRight: `1px solid ${sidebarBdr}` }}
        className="hidden md:flex flex-col fixed left-0 top-0 h-full w-60 z-40 p-5"
      >
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5 mb-8">
          <div className="w-8 h-8 rounded-lg bg-[#7c3aed] flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5" width={18} height={18}>
              <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z" fill="white"/>
            </svg>
          </div>
          <span style={{ color: nameClr }} className="text-[15px] font-bold tracking-tight">Solo Leveling</span>
        </Link>

        {/* User level mini card */}
        {user && xpData && (
          <div style={{ background: cardBg, border: `1px solid ${cardBdr}` }} className="rounded-xl p-3 mb-6">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#7c3aed] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {user.level}
              </div>
              <div className="min-w-0">
                <p style={{ color: nameClr }} className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-xs text-purple-400 truncate">{levelTitle}</p>
              </div>
            </div>
            <div style={{ background: xpBg }} className="w-full rounded-full h-1.5">
              <div
                className="bg-[#7c3aed] h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${xpData.pct}%` }}
              />
            </div>
            <p style={{ color: xpSubClr }} className="text-xs mt-1.5 tabular-nums">
              {xpData.xpInLevel.toLocaleString()} / {xpData.xpForThisLevel.toLocaleString()} XP
            </p>
          </div>
        )}

        <nav className="flex flex-col gap-0.5 flex-1">
          {navItems.map(({ to, label, Icon }) => {
            const active = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-[#7c3aed] text-white' : inactiveClr
                }`}
              >
                <Icon className="w-4.5 h-4.5 flex-shrink-0" width={18} height={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Theme toggle + Logout */}
        <div className="flex flex-col gap-1 mt-2">
          <button
            onClick={toggle}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${toggleBg}`}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark
              ? <SunIcon className="w-4.5 h-4.5 flex-shrink-0" width={18} height={18} />
              : <MoonIcon className="w-4.5 h-4.5 flex-shrink-0" width={18} height={18} />
            }
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${logoutClr}`}
          >
            <ArrowRightOnRectangleIcon className="w-4.5 h-4.5" width={18} height={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav
        style={{ background: mobileBg, borderTop: `1px solid ${mobileBdr}` }}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex"
      >
        {navItems.slice(0, 4).map(({ to, label, Icon }) => {
          const active = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                active ? 'text-[#7c3aed]' : isDark ? 'text-gray-600' : 'text-gray-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              {label}
            </Link>
          );
        })}
        {/* Theme toggle as 5th mobile tab */}
        <button
          onClick={toggle}
          className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
            isDark ? 'text-yellow-400' : 'text-purple-600'
          }`}
        >
          {isDark
            ? <SunIcon className="w-5 h-5 mb-0.5" />
            : <MoonIcon className="w-5 h-5 mb-0.5" />
          }
          {isDark ? 'Light' : 'Dark'}
        </button>
      </nav>
    </>
  );
}
