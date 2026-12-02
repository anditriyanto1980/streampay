import React, { useState, useMemo } from 'react';
import { StreamerPeriodStats, IncomeRecord, PeriodType, DateRangeInfo } from '../types';
import { formatIDR } from '../utils/formatters';
import { MONTH_NAMES_ID } from '../constants';
import { StreamerAvatar } from './StreamerAvatar';
import {
  FileSpreadsheet,
  FileText,
  Printer,
  ChevronLeft,
  ChevronRight,
  Percent,
  Calendar,
  Clock,
  BarChart3,
  CalendarRange,
  SlidersHorizontal,
} from 'lucide-react';

interface PerformanceReportViewProps {
  periodType: PeriodType;
  onPeriodTypeChange: (type: PeriodType) => void;
  dateRange: DateRangeInfo;

  selectedDailyDate: string;
  onDailyDateChange: (date: string) => void;

  selectedWeeklyAnchor: string;
  onWeeklyAnchorChange: (date: string) => void;

  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;

  customStartDate: string;
  customEndDate: string;
  onCustomRangeChange: (start: string, end: string) => void;

  stats: StreamerPeriodStats[];
  records: IncomeRecord[];
  allRecords: IncomeRecord[];

  onExportExcel: () => void;
  onExportPdf: () => void;
}

export const PerformanceReportView: React.FC<PerformanceReportViewProps> = ({
  periodType,
  onPeriodTypeChange,
  dateRange,
  selectedDailyDate,
  onDailyDateChange,
  selectedWeeklyAnchor,
  onWeeklyAnchorChange,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  customStartDate,
  customEndDate,
  onCustomRangeChange,
  stats,
  records,
  allRecords,
  onExportExcel,
  onExportPdf,
}) => {
  const [commissionRate, setCommissionRate] = useState<number>(5);
  const [showCommission, setShowCommission] = useState<boolean>(false);

  const totalIncome = stats.reduce((sum, s) => sum + s.totalIncome, 0);
  const totalShopee = stats.reduce((sum, s) => sum + s.shopeeIncome, 0);
  const totalTokped = stats.reduce((sum, s) => sum + s.tokpedIncome, 0);
  const totalSessions = stats.reduce((sum, s) => sum + s.sessionCount, 0);

  const handleShiftDay = (deltaDays: number) => {
    const parts = selectedDailyDate.split('-');
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    d.setDate(d.getDate() + deltaDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onDailyDateChange(`${y}-${m}-${day}`);
  };

  const handleShiftWeek = (deltaWeeks: number) => {
    const parts = selectedWeeklyAnchor.split('-');
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    d.setDate(d.getDate() + deltaWeeks * 7);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onWeeklyAnchorChange(`${y}-${m}-${day}`);
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      onMonthChange(12);
      onYearChange(selectedYear - 1);
    } else {
      onMonthChange(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      onMonthChange(1);
      onYearChange(selectedYear + 1);
    } else {
      onMonthChange(selectedMonth + 1);
    }
  };

  const setQuickCustomRange = (daysBack: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (daysBack - 1));
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    onCustomRangeChange(fmt(start), fmt(end));
  };

  const yearlyMonthlyBreakdown = useMemo(() => {
    if (periodType !== 'yearly') return [];
    return MONTH_NAMES_ID.map((name, idx) => {
      const mNum = idx + 1;
      const mRecs = allRecords.filter((r) => {
        if (!r.transactionDate) return false;
        const [y, m] = r.transactionDate.split('-').map(Number);
        return y === selectedYear && m === mNum;
      });
      const income = mRecs.reduce((sum, r) => sum + r.amount, 0);
      return {
        monthIndex: mNum,
        monthName: name.slice(0, 3),
        fullMonthName: name,
        income,
        sessions: mRecs.length,
      };
    });
  }, [allRecords, selectedYear, periodType]);

  const maxYearlyMonthIncome = useMemo(() => {
    return Math.max(...yearlyMonthlyBreakdown.map((m) => m.income), 1);
  }, [yearlyMonthlyBreakdown]);

  const periodTabs: Array<{ id: PeriodType; label: string; icon: React.ReactNode }> = [
    { id: 'daily', label: 'Harian', icon: <Clock className="w-3.5 h-3.5" /> },
    { id: 'weekly', label: 'Mingguan', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'monthly', label: 'Bulanan', icon: <CalendarRange className="w-3.5 h-3.5" /> },
    { id: 'yearly', label: 'Tahunan', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'custom', label: 'Kustom', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
  ];

  return (
    <section className="bg-white dark:bg-[#121620] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden transition-colors">
      {/* Header & Period Switcher */}
      <div className="p-5 sm:p-6 space-y-5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Laporan Performa · {dateRange.label}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {records.length} transaksi tercatat · Pilih periode analisis dan unduh laporan resmi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Ekspor Excel</span>
            </button>
            <button
              onClick={onExportPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Ekspor PDF</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              title="Cetak Laporan"
              aria-label="Cetak Laporan"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Period Tabs + Active Sub-Controls */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 no-print">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start">
            {periodTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onPeriodTypeChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  periodType === tab.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Dynamic Sub-Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {periodType === 'daily' && (
              <>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    onClick={() => handleShiftDay(-1)}
                    className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title="Hari Sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={selectedDailyDate}
                    onChange={(e) => onDailyDateChange(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                  <button
                    onClick={() => handleShiftDay(1)}
                    className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title="Hari Berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => onDailyDateChange('2026-11-09')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  09 Nov
                </button>
                <button
                  onClick={() => onDailyDateChange('2026-11-08')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  08 Nov
                </button>
              </>
            )}

            {periodType === 'weekly' && (
              <>
                <button
                  onClick={() => handleShiftWeek(-1)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  title="Minggu Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {dateRange.label}
                </span>
                <button
                  onClick={() => handleShiftWeek(1)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  title="Minggu Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onWeeklyAnchorChange('2026-11-09')}
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Minggu Ini
                </button>
              </>
            )}

            {periodType === 'monthly' && (
              <>
                <button
                  onClick={handlePrevMonth}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  title="Bulan Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <select
                  value={selectedMonth}
                  onChange={(e) => onMonthChange(parseInt(e.target.value, 10))}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white cursor-pointer"
                >
                  {MONTH_NAMES_ID.map((m, idx) => (
                    <option key={m} value={idx + 1}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white cursor-pointer"
                >
                  {[2027, 2026, 2025, 2024].map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleNextMonth}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  title="Bulan Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onMonthChange(11);
                    onYearChange(2026);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Nov 2026
                </button>
                <button
                  onClick={() => {
                    onMonthChange(10);
                    onYearChange(2026);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Okt 2026
                </button>
              </>
            )}

            {periodType === 'yearly' && (
              <select
                value={selectedYear}
                onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
                className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white cursor-pointer"
              >
                {[2027, 2026, 2025, 2024].map((y) => (
                  <option key={y} value={y}>
                    Tahun {y}
                  </option>
                ))}
              </select>
            )}

            {periodType === 'custom' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => onCustomRangeChange(e.target.value, customEndDate)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-400">s/d</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => onCustomRangeChange(customStartDate, e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setQuickCustomRange(7)}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  7H
                </button>
                <button
                  type="button"
                  onClick={() => setQuickCustomRange(14)}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  14H
                </button>
                <button
                  type="button"
                  onClick={() => setQuickCustomRange(30)}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  30H
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Yearly Interactive 12-Month Selector (Visible only in Yearly mode) */}
      {periodType === 'yearly' && (
        <div className="px-5 sm:px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/20 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Distribusi 12 Bulan ({selectedYear})
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Klik batang untuk membuka rincian bulan
            </span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-3 items-end h-40">
            {yearlyMonthlyBreakdown.map((m) => {
              const heightPct = (m.income / maxYearlyMonthIncome) * 100;
              const isSelected = selectedMonth === m.monthIndex;

              return (
                <button
                  key={m.monthIndex}
                  type="button"
                  onClick={() => {
                    onMonthChange(m.monthIndex);
                    onPeriodTypeChange('monthly');
                  }}
                  className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer group"
                >
                  <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap tabular-nums">
                    {m.income > 0 ? `${(m.income / 1000000).toFixed(1)}Jt` : '0'}
                  </span>
                  <div className="w-full bg-slate-200/70 dark:bg-slate-800 rounded-lg h-24 flex items-end p-0.5">
                    <div
                      className={`w-full rounded-md transition-all duration-300 ${
                        isSelected
                          ? 'bg-slate-900 dark:bg-white'
                          : m.income > 0
                          ? 'bg-indigo-500/80 group-hover:bg-indigo-600'
                          : 'bg-transparent'
                      }`}
                      style={{ height: `${Math.max(heightPct, m.income > 0 ? 10 : 0)}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isSelected
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {m.monthName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Streamer Recapitulation Table + Commission Calculator */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Rekapitulasi Per Streamer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rincian omset bersih, kontribusi, serta estimasi komisi tim
            </p>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              onClick={() => setShowCommission(!showCommission)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer whitespace-nowrap ${
                showCommission
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Percent className="w-3.5 h-3.5" />
              <span>{showCommission ? 'Tutup Komisi' : 'Hitung Komisi'}</span>
            </button>

            {showCommission && (
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>Tarif</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={commissionRate}
                  onChange={(e) =>
                    setCommissionRate(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="w-14 px-2 py-1 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 font-mono font-bold text-center text-slate-900 dark:text-white tabular-nums"
                />
                <span>%</span>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-y border-slate-200/80 dark:border-slate-800/80 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4">Streamer</th>
                <th className="py-3 px-4 text-right">Shopee Live</th>
                <th className="py-3 px-4 text-right">Tokopedia Live</th>
                <th className="py-3 px-4 text-right">Total Masuk</th>
                <th className="py-3 px-4 text-right">Kontribusi</th>
                <th className="py-3 px-4 text-right">Sesi</th>
                <th className="py-3 pl-4 text-right">Rata-rata / Sesi</th>
                {showCommission && (
                  <th className="py-3 pl-4 text-right text-indigo-600 dark:text-indigo-400">
                    Est. Komisi ({commissionRate}%)
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {stats.map((item) => {
                const commission = (item.totalIncome * commissionRate) / 100;
                return (
                  <tr
                    key={item.streamer.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <StreamerAvatar streamer={item.streamer} size="sm" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {item.streamer.name}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            {item.totalOrders} pesanan
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-[13px] font-medium text-[#EE4D2D] tabular-nums">
                      {formatIDR(item.shopeeIncome)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-[13px] font-medium text-[#00A84F] dark:text-emerald-400 tabular-nums">
                      {formatIDR(item.tokpedIncome)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatIDR(item.totalIncome)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      {item.percentageOfTotal.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      {item.sessionCount}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.sessionCount > 0 ? formatIDR(Math.round(item.avgPerSession)) : '-'}
                    </td>
                    {showCommission && (
                      <td className="py-3.5 pl-4 text-right font-mono text-xs sm:text-[13px] font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {formatIDR(commission)}
                      </td>
                    )}
                  </tr>
                );
              })}

              {/* Summary Footer Row */}
              <tr className="border-t-2 border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-slate-900/40">
                <td className="py-4 pr-4 text-xs sm:text-sm font-display">Total Keseluruhan</td>
                <td className="py-4 px-4 text-right font-mono text-xs sm:text-[13px] text-[#EE4D2D] tabular-nums">
                  {formatIDR(totalShopee)}
                </td>
                <td className="py-4 px-4 text-right font-mono text-xs sm:text-[13px] text-[#00A84F] dark:text-emerald-400 tabular-nums">
                  {formatIDR(totalTokped)}
                </td>
                <td className="py-4 px-4 text-right font-mono text-sm sm:text-base tabular-nums">
                  {formatIDR(totalIncome)}
                </td>
                <td className="py-4 px-4 text-right font-mono text-xs tabular-nums">100%</td>
                <td className="py-4 px-4 text-right font-mono text-xs tabular-nums">
                  {totalSessions}
                </td>
                <td className="py-4 pl-4 text-right font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {totalSessions > 0 ? formatIDR(Math.round(totalIncome / totalSessions)) : '-'}
                </td>
                {showCommission && (
                  <td className="py-4 pl-4 text-right font-mono text-sm text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {formatIDR((totalIncome * commissionRate) / 100)}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
