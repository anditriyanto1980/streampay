import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  FileSpreadsheet,
  FileText,
  Download,
  Trash2,
  X,
  Users,
  Cloud,
} from 'lucide-react';
import { StreamerId, StreamerPeriodStats } from '../types';
import { StreamerAvatar } from './StreamerAvatar';

interface SidebarProps {
  activeTab: 'rekap' | 'tabel';
  onTabChange: (tab: 'rekap' | 'tabel') => void;
  selectedStreamer: StreamerId | 'all';
  onSelectStreamer: (streamerId: StreamerId | 'all') => void;
  periodStats: StreamerPeriodStats[];
  recordCount: number;
  onExportExcel: () => void;
  onExportPdf: () => void;
  onBackupJson: () => void;
  onOpenClearDatabase: () => void;
  isCloudConnected: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  selectedStreamer,
  onSelectStreamer,
  periodStats,
  recordCount,
  onExportExcel,
  onExportPdf,
  onBackupJson,
  onOpenClearDatabase,
  isCloudConnected,
  mobileOpen,
  onCloseMobile,
}) => {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#10141D] border-r border-slate-200/80 dark:border-slate-800/80 select-none">
      {/* Brand Lockup */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/70 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-slate-800 p-1.5 flex items-center justify-center shrink-0">
            <img
              src="/favicon.png"
              alt="Logo StreamPay"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display font-extrabold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            StreamPay
          </span>
        </div>

        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
          aria-label="Tutup navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-7">
        {/* Primary Views */}
        <div>
          <div className="px-2.5 mb-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            Menu Utama
          </div>
          <nav className="space-y-1">
            <button
              onClick={() => {
                onTabChange('rekap');
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                activeTab === 'rekap'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                <span>Rekap & Grafik</span>
              </span>
            </button>

            <button
              onClick={() => {
                onTabChange('tabel');
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                activeTab === 'tabel'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <ReceiptText className="w-4 h-4 shrink-0" />
                <span>Daftar Transaksi</span>
              </span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeTab === 'tabel'
                    ? 'text-slate-300 dark:text-slate-600'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {recordCount}
              </span>
            </button>
          </nav>
        </div>

        {/* Streamer Quick Filter Dock */}
        <div>
          <div className="px-2.5 mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              Filter Tim Streamer
            </span>
            {selectedStreamer !== 'all' && (
              <button
                onClick={() => onSelectStreamer('all')}
                className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          <div className="space-y-1">
            <button
              onClick={() => {
                onSelectStreamer('all');
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                selectedStreamer === 'all'
                  ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                <Users className="w-3.5 h-3.5" />
              </div>
              <span className="truncate">Semua Streamer (4)</span>
            </button>

            {periodStats.map((item) => {
              const isSelected = selectedStreamer === item.streamer.id;
              return (
                <button
                  key={item.streamer.id}
                  onClick={() => {
                    onSelectStreamer(isSelected ? 'all' : item.streamer.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] transition-all ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <StreamerAvatar streamer={item.streamer} size="xs" />
                    <span className="truncate">{item.streamer.name}</span>
                  </div>
                  <span
                    className="font-mono text-[11px] font-semibold tabular-nums shrink-0"
                    style={{ color: isSelected ? item.streamer.color : undefined }}
                  >
                    {item.percentageOfTotal.toFixed(0)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Export & Data Actions */}
        <div>
          <div className="px-2.5 mb-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            Laporan & Cadangan
          </div>
          <div className="space-y-1">
            <button
              onClick={() => {
                onExportExcel();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="whitespace-nowrap">Ekspor Excel (.xlsx)</span>
            </button>

            <button
              onClick={() => {
                onExportPdf();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
            >
              <FileText className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="whitespace-nowrap">Ekspor PDF</span>
            </button>

            <button
              onClick={() => {
                onBackupJson();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <Download className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="whitespace-nowrap">Backup JSON</span>
            </button>

            <button
              onClick={() => {
                onOpenClearDatabase();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-500 dark:text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">Hapus Database</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Attribution Footer */}
      <div className="px-5 py-4 border-t border-slate-200/70 dark:border-slate-800/70 space-y-1.5 shrink-0">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Cloud className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{isCloudConnected ? 'Firebase Tersinkronisasi' : 'Mode Cache Lokal'}</span>
        </div>
        <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
          Powered By : Andi Triyanto
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-[272px] max-w-[82vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
