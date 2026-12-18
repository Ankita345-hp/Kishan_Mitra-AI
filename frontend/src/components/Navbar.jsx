import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  Menu,
  X,
  LogOut,
  Bot,
  Camera,
  CloudSun,
  Landmark,
  History,
  LayoutDashboard,
  ChevronDown,
  User,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LanguageSelector from './LanguageSelector';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = user
    ? [
        { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/assistant', label: t('nav.assistant'), icon: Bot },
        { to: '/crop-health', label: t('nav.cropHealth'), icon: Camera },
        { to: '/weather', label: t('nav.weather'), icon: CloudSun },
        { to: '/schemes', label: t('nav.schemes'), icon: Landmark },
        { to: '/history', label: t('nav.history'), icon: History },
      ]
    : [
        { to: '/weather', label: t('nav.weather'), icon: CloudSun },
        { to: '/schemes', label: t('nav.schemes'), icon: Landmark },
      ];

  const savedLocation = [profile?.district, profile?.state].filter(Boolean).join(', ');
  const initials = (user?.full_name || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to={user ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-[#14532d] text-white flex items-center justify-center shadow-xs group-hover:bg-[#166534] transition-colors">
            <Sprout className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="font-semibold text-[15px] text-slate-900 tracking-tight block leading-tight">
              {t('common.brand')}
            </span>
            <span className="text-[11px] text-slate-500 font-medium hidden sm:block leading-tight">
              {t('common.tagline')}
            </span>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-50 text-[#14532d] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden xl:flex items-center gap-3 shrink-0">
          <LanguageSelector />

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-colors cursor-pointer"
                aria-expanded={profileOpen}
              >
                <span className="w-7 h-7 rounded-md bg-[#14532d] text-white text-xs font-semibold flex items-center justify-center">
                  {initials}
                </span>
                <span className="text-xs font-medium text-slate-800 max-w-[110px] truncate">
                  {user.full_name}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    {savedLocation && (
                      <p className="text-xs text-emerald-700 mt-1.5 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {savedLocation}
                      </p>
                    )}
                  </div>
                  <div className="py-1">
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      {t('nav.profileDashboard')}
                    </Link>
                    <Link
                      to="/history"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <History className="w-3.5 h-3.5 text-slate-500" />
                      {t('nav.savedPlans')}
                    </Link>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {t('common.logout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                {t('common.signIn')}
              </Link>
              <Link
                to="/auth?mode=signup"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#14532d] text-white hover:bg-[#166534] transition-colors shadow-xs"
              >
                {t('common.getStarted')}
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label={t('nav.toggleMenu')}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t('common.language')}</span>
            <LanguageSelector />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-200 text-[#14532d] font-semibold'
                        : 'bg-slate-50 border-slate-200/70 text-slate-700'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          {user ? (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{user.full_name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {savedLocation || user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('common.logout')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
              >
                {t('common.signIn')}
              </Link>
              <Link
                to="/auth?mode=signup"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-lg bg-[#14532d] text-white text-xs font-semibold"
              >
                {t('common.getStarted')}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
