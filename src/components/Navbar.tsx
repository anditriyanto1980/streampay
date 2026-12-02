import React from 'react';
import {
  Plus,
  LogIn,
  LogOut,
  Menu,
  Sun,
  Moon,
} from 'lucide-react';
import { User } from 'firebase/auth';

interface NavbarProps {
  onOpenNewTransaction: () => void;
  activeTab: 'rekap' | 'tabel';
  periodLabel: string;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNewTransaction,
  activeTab,
  periodLabel,
  user,
  onLogin,
  onLogout,
  isDarkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F6F7FA]/85 dark:bg-[#0B0E14]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors no-print">
      <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Clean Contextual Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-xl transition-colors"
            aria-label="Buka menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile compact logo */}
          <div className="lg:hidden flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-800 p-1 flex items-center justify-center">
              <img src="/favicon.png" alt="Logo StreamPay" className="w-full h-full object-contain" />
            </div>
            <span className="font-display font-extrabold text-base text-slate-900 dark:text-white whitespace-nowrap">
              StreamPay
            </span>
          </div>

          {/* Desktop clean breadcrumb trail */}
          <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Workspace
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              {activeTab === 'rekap' ? 'Rekap & Performa' : 'Daftar Transaksi'}
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 truncate">
              {periodLabel}
            </span>
          </div>
        </div>

        {/* Right: Theme Toggle, Account, Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Light / Dark Mode Switch */}
          <button
            onClick={onToggleDarkMode}
            className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all"
            title={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            aria-label={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Account Control */}
          {user ? (
            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div
                className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-200 overflow-hidden border border-slate-200 dark:border-slate-700"
                title={user.email || 'Pengguna'}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Akun pengguna'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (user.displayName || user.email || 'U').charAt(0).toUpperCase()
                )}
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-colors"
                title="Keluar dari akun"
                aria-label="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl border border-slate-200/90 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0"
              title="Masuk dengan akun Google"
            >
              <LogIn className="w-3.5 h-3.5 text-slate-500" />
              <span>Masuk</span>
            </button>
          )}

          {/* Single Dominant Primary CTA */}
          <button
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-400 text-white dark:text-slate-950 active:scale-[0.98] text-xs sm:text-[13px] font-bold rounded-xl shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Input Uang Masuk</span>
          </button>
        </div>
      </div>
    </header>
  );
};
