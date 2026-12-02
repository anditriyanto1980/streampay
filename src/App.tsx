import React, { useState, useEffect, useMemo } from 'react';
import {
  IncomeRecord,
  StreamerId,
  PlatformId,
  StreamerPeriodStats,
  PeriodType,
  DateRangeInfo,
} from './types';
import { STREAMER_LIST } from './constants';
import {
  loadRecordsFromStorage,
  saveRecordsToStorage,
  clearAllDatabaseRecords,
  exportDataAsJson,
} from './utils/storage';
import { INITIAL_SAMPLE_RECORDS } from './utils/sampleData';
import { exportPeriodReportToExcel } from './utils/exportExcel';
import { exportPeriodReportToPdf } from './utils/exportPdf';
import { formatIDR } from './utils/formatters';
import {
  getDailyRange,
  getWeeklyRange,
  getMonthlyRange,
  getYearlyRange,
  getCustomRange,
} from './utils/dateRanges';
import {
  auth,
  testConnection,
  subscribeToIncomeRecords,
  saveIncomeRecordToFirestore,
  deleteIncomeRecordFromFirestore,
  clearAllIncomeRecordsFromFirestore,
  seedInitialDataIfEmpty,
  loginWithGoogle,
  logoutUser,
} from './firebase';
import { User, onAuthStateChanged } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { StreamerCardsGrid } from './components/StreamerCardsGrid';
import { PerformanceReportView } from './components/PerformanceReportView';
import { TransactionTable } from './components/TransactionTable';
import { TransactionFormModal } from './components/TransactionFormModal';
import { ClearDatabaseModal } from './components/ClearDatabaseModal';
import { RevenueTrendChart } from './components/RevenueTrendChart';
import { CheckCircle2, Cloud, ArrowUpRight, Layers, TrendingUp } from 'lucide-react';

const THEME_STORAGE_KEY = 'streampay_theme_v1';

export default function App() {
  const [records, setRecords] = useState<IncomeRecord[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Light / Dark Mode state synced with documentElement.classList
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      } catch {}
    } else {
      root.classList.remove('dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
      } catch {}
    }
  }, [isDarkMode]);

  // Period state: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');

  // Specific period controllers
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>('2026-11-09');
  const [selectedWeeklyAnchor, setSelectedWeeklyAnchor] = useState<string>('2026-11-09');
  const [selectedMonth, setSelectedMonth] = useState<number>(() => new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [customStartDate, setCustomStartDate] = useState<string>('2026-11-01');
  const [customEndDate, setCustomEndDate] = useState<string>('2026-11-09');

  const [selectedStreamer, setSelectedStreamer] = useState<StreamerId | 'all'>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<IncomeRecord | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'rekap' | 'tabel'>('rekap');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Calculate current DateRangeInfo based on active period
  const currentDateRange: DateRangeInfo = useMemo(() => {
    switch (periodType) {
      case 'daily':
        return getDailyRange(selectedDailyDate);
      case 'weekly':
        return getWeeklyRange(selectedWeeklyAnchor);
      case 'monthly':
        return getMonthlyRange(selectedYear, selectedMonth);
      case 'yearly':
        return getYearlyRange(selectedYear);
      case 'custom':
        return getCustomRange(customStartDate, customEndDate);
      default:
        return getMonthlyRange(selectedYear, selectedMonth);
    }
  }, [
    periodType,
    selectedDailyDate,
    selectedWeeklyAnchor,
    selectedMonth,
    selectedYear,
    customStartDate,
    customEndDate,
  ]);

  // Initialize and subscribe to Firebase Firestore in real-time (UNCHANGED SYSTEM LOGIC)
  useEffect(() => {
    const local = loadRecordsFromStorage();
    if (local && local.length > 0) {
      setRecords(local);
    }

    testConnection().then((connected) => {
      setIsCloudConnected(connected);
    });

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    seedInitialDataIfEmpty(INITIAL_SAMPLE_RECORDS);

    const unsubscribeSnapshot = subscribeToIncomeRecords(
      (liveRecords) => {
        setRecords(liveRecords);
        saveRecordsToStorage(liveRecords);
        setIsCloudConnected(true);
      },
      (error) => {
        console.warn('Realtime sync fallback to local cache:', error);
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeSnapshot();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Filter records matching the current DateRange
  const periodFilteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (!r.transactionDate) return false;
      return (
        r.transactionDate >= currentDateRange.startDate &&
        r.transactionDate <= currentDateRange.endDate
      );
    });
  }, [records, currentDateRange]);

  // Compute stats for all 4 streamers for the active period
  const periodStats: StreamerPeriodStats[] = useMemo(() => {
    const totalPeriodIncome = periodFilteredRecords.reduce((sum, r) => sum + r.amount, 0);

    return STREAMER_LIST.map((profile) => {
      const streamerRecs = periodFilteredRecords.filter((r) => r.streamerId === profile.id);
      const totalIncome = streamerRecs.reduce((sum, r) => sum + r.amount, 0);
      const shopeeIncome = streamerRecs
        .filter((r) => r.platform === 'shopee')
        .reduce((sum, r) => sum + r.amount, 0);
      const tokpedIncome = streamerRecs
        .filter((r) => r.platform === 'tokopedia')
        .reduce((sum, r) => sum + r.amount, 0);
      const sessionCount = streamerRecs.length;
      const totalOrders = streamerRecs.reduce((sum, r) => sum + (r.orderCount || 0), 0);
      const percentageOfTotal = totalPeriodIncome > 0 ? (totalIncome / totalPeriodIncome) * 100 : 0;
      const avgPerSession = sessionCount > 0 ? totalIncome / sessionCount : 0;

      return {
        streamer: profile,
        totalIncome,
        shopeeIncome,
        tokpedIncome,
        sessionCount,
        totalOrders,
        percentageOfTotal,
        avgPerSession,
      };
    });
  }, [periodFilteredRecords]);

  // Hero strip aggregate metrics
  const periodTotals = useMemo(() => {
    const totalIncome = periodStats.reduce((sum, s) => sum + s.totalIncome, 0);
    const totalShopee = periodStats.reduce((sum, s) => sum + s.shopeeIncome, 0);
    const totalTokped = periodStats.reduce((sum, s) => sum + s.tokpedIncome, 0);
    const totalSessions = periodStats.reduce((sum, s) => sum + s.sessionCount, 0);
    const totalOrders = periodStats.reduce((sum, s) => sum + s.totalOrders, 0);
    const shopeePct = totalIncome > 0 ? (totalShopee / totalIncome) * 100 : 0;
    const tokpedPct = totalIncome > 0 ? (totalTokped / totalIncome) * 100 : 0;
    const avgPerSession = totalSessions > 0 ? totalIncome / totalSessions : 0;
    const topStreamer = [...periodStats].sort((a, b) => b.totalIncome - a.totalIncome)[0];

    return {
      totalIncome,
      totalShopee,
      totalTokped,
      totalSessions,
      totalOrders,
      shopeePct,
      tokpedPct,
      avgPerSession,
      topStreamer: topStreamer && topStreamer.totalIncome > 0 ? topStreamer : null,
    };
  }, [periodStats]);

  // Handle Save (writes to Firebase Firestore + local cache)
  const handleSaveTransaction = async (
    items: Array<Omit<IncomeRecord, 'id' | 'createdAt'>>,
    existingId?: string
  ) => {
    if (existingId && items.length > 0) {
      const item = items[0];
      const existing = records.find((r) => r.id === existingId);
      const updatedRec: IncomeRecord = {
        ...item,
        id: existingId,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };

      const updated = records.map((r) => (r.id === existingId ? updatedRec : r));
      setRecords(updated);
      saveRecordsToStorage(updated);

      try {
        await saveIncomeRecordToFirestore(updatedRec);
      } catch (err) {
        console.error('Failed to update in Firestore:', err);
      }

      showToast('Data pencatatan uang masuk berhasil diperbarui!');
    } else {
      const newRecs: IncomeRecord[] = items.map((item, idx) => ({
        ...item,
        id: `rec-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
        createdAt: new Date().toISOString(),
      }));

      const updated = [...newRecs, ...records];
      setRecords(updated);
      saveRecordsToStorage(updated);

      for (const rec of newRecs) {
        try {
          await saveIncomeRecordToFirestore(rec);
        } catch (err) {
          console.error('Failed to create in Firestore:', err);
        }
      }

      const totalNominal = items.reduce((sum, i) => sum + i.amount, 0);
      showToast(
        items.length > 1
          ? `Tersimpan 2 transaksi: Shopee & Tokopedia total ${formatIDR(totalNominal)}!`
          : `Pencatatan uang masuk ${formatIDR(totalNominal)} berhasil disimpan!`
      );
    }
    setEditingRecord(null);
  };

  // Handle Delete
  const handleDeleteTransaction = async (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    setRecords(updated);
    saveRecordsToStorage(updated);

    try {
      await deleteIncomeRecordFromFirestore(id);
    } catch (err) {
      console.error('Failed to delete from Firestore:', err);
    }

    showToast('Catatan transaksi berhasil dihapus.');
  };

  // Handle Clear Entire Database
  const handleConfirmClearDatabase = async () => {
    const cleared = clearAllDatabaseRecords();
    setRecords(cleared);

    try {
      await clearAllIncomeRecordsFromFirestore();
    } catch (err) {
      console.error('Clear firestore error:', err);
    }

    showToast('Seluruh database transaksi di Cloud Firestore berhasil dikosongkan.');
  };

  const handleBackupJson = () => {
    exportDataAsJson(records);
    showToast('File backup data JSON berhasil diunduh.');
  };

  const handleGoogleLogin = async () => {
    try {
      const loggedUser = await loginWithGoogle();
      if (loggedUser) {
        setUser(loggedUser);
        showToast(`Selamat datang, ${loggedUser.displayName || loggedUser.email}!`);
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setUser(null);
      showToast('Anda telah keluar dari akun.');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleExportExcel = () => {
    exportPeriodReportToExcel(periodFilteredRecords, periodStats, currentDateRange.label);
    showToast(`Laporan Excel (${currentDateRange.label}) berhasil diunduh!`);
  };

  const handleExportPdf = () => {
    exportPeriodReportToPdf(periodFilteredRecords, periodStats, currentDateRange.label);
    showToast(`Laporan PDF (${currentDateRange.label}) berhasil diunduh!`);
  };

  const handleOpenEdit = (rec: IncomeRecord) => {
    setEditingRecord(rec);
    setIsFormOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F6F7FA] dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Subtle Animated Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 right-6 z-50 no-print"
          >
            <div className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-3 rounded-2xl shadow-xl border border-slate-800 dark:border-slate-200 flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workspace Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        selectedStreamer={selectedStreamer}
        onSelectStreamer={setSelectedStreamer}
        periodStats={periodStats}
        recordCount={periodFilteredRecords.length}
        onExportExcel={handleExportExcel}
        onExportPdf={handleExportPdf}
        onBackupJson={handleBackupJson}
        onOpenClearDatabase={() => setIsClearModalOpen(true)}
        isCloudConnected={isCloudConnected}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Clean Sticky Top Bar */}
        <Navbar
          onOpenNewTransaction={handleOpenCreate}
          activeTab={activeTab}
          periodLabel={currentDateRange.label}
          user={user}
          onLogin={handleGoogleLogin}
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Main Scrollable Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
          {/* Editorial Hero Header & Instant KPI Strip */}
          <section className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                    <Cloud className="w-3.5 h-3.5 text-indigo-500" />
                    {isCloudConnected ? 'Firebase Cloud' : 'Cache Lokal'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Shopee Live & Tokopedia Live</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentDateRange.label}</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight text-balance">
                  Data Pendapatan Live Streamer
                </h1>
              </div>

              {/* Quick Tab Switcher for Mobile & Fast Access */}
              <div className="inline-flex items-center gap-1 p-1 bg-white dark:bg-[#121620] border border-slate-200/90 dark:border-slate-800 rounded-xl self-start md:self-auto">
                <button
                  onClick={() => setActiveTab('rekap')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === 'rekap'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Rekap & Analisis</span>
                </button>
                <button
                  onClick={() => setActiveTab('tabel')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === 'tabel'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Transaksi ({periodFilteredRecords.length})</span>
                </button>
              </div>
            </div>

            {/* Single-Elevation Horizontal KPI Strip (Zero Nested Cards) */}
            <div className="bg-white dark:bg-[#121620] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/70 dark:divide-slate-800/70">
                {/* KPI 1: Total Omset */}
                <div className="p-5 sm:p-6 space-y-1.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Total Omset Periode
                  </div>
                  <div className="font-mono text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                    {formatIDR(periodTotals.totalIncome)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {periodTotals.totalSessions} sesi live · {periodTotals.totalOrders} pesanan
                  </div>
                </div>

                {/* KPI 2: Shopee Live */}
                <div className="p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium">
                    <span className="text-[#EE4D2D] font-semibold">Shopee Live</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {periodTotals.shopeePct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                    {formatIDR(periodTotals.totalShopee)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Porsi kontribusi kanal Shopee
                  </div>
                </div>

                {/* KPI 3: Tokopedia Live */}
                <div className="p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium">
                    <span className="text-[#00A84F] dark:text-emerald-400 font-semibold">
                      Tokopedia Live
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {periodTotals.tokpedPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                    {formatIDR(periodTotals.totalTokped)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Porsi kontribusi kanal Tokopedia
                  </div>
                </div>

                {/* KPI 4: Avg / Top Performer */}
                <div className="p-5 sm:p-6 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>Rata-rata / Sesi</span>
                    {periodTotals.topStreamer && (
                      <span className="inline-flex items-center gap-0.5 text-indigo-600 dark:text-indigo-400 font-semibold">
                        Top: {periodTotals.topStreamer.streamer.name}
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                    {formatIDR(Math.round(periodTotals.avgPerSession))}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Efisiensi per siaran langsung
                  </div>
                </div>
              </div>

              {/* Clean Platform Ratio Progress Bar along bottom edge */}
              {periodTotals.totalIncome > 0 && (
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 flex">
                  <div
                    className="h-full bg-[#FF5A1F] transition-all duration-500"
                    style={{ width: `${periodTotals.shopeePct}%` }}
                    title={`Shopee Live: ${periodTotals.shopeePct.toFixed(1)}%`}
                  />
                  <div
                    className="h-full bg-[#00B853] transition-all duration-500"
                    style={{ width: `${periodTotals.tokpedPct}%` }}
                    title={`Tokopedia Live: ${periodTotals.tokpedPct.toFixed(1)}%`}
                  />
                </div>
              )}
            </div>
          </section>

          {/* 3D Bar / Cylinder / Line Revenue Trend Chart */}
          <RevenueTrendChart
            records={records}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
          />

          {/* 4 Live Streamer Cards Grid */}
          <StreamerCardsGrid
            stats={periodStats}
            selectedStreamer={selectedStreamer}
            onSelectStreamer={(sId) => {
              setSelectedStreamer(sId);
            }}
            periodLabel={currentDateRange.label}
          />

          {/* Tab 1: Rekap & Laporan Multidimensi */}
          {activeTab === 'rekap' && (
            <div className="space-y-8">
              <PerformanceReportView
                periodType={periodType}
                onPeriodTypeChange={setPeriodType}
                dateRange={currentDateRange}
                selectedDailyDate={selectedDailyDate}
                onDailyDateChange={setSelectedDailyDate}
                selectedWeeklyAnchor={selectedWeeklyAnchor}
                onWeeklyAnchorChange={setSelectedWeeklyAnchor}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                onMonthChange={setSelectedMonth}
                onYearChange={setSelectedYear}
                customStartDate={customStartDate}
                customEndDate={customEndDate}
                onCustomRangeChange={(start, end) => {
                  setCustomStartDate(start);
                  setCustomEndDate(end);
                }}
                stats={periodStats}
                records={periodFilteredRecords}
                allRecords={records}
                onExportExcel={handleExportExcel}
                onExportPdf={handleExportPdf}
              />

              <TransactionTable
                records={periodFilteredRecords}
                selectedStreamer={selectedStreamer}
                onSelectStreamer={setSelectedStreamer}
                selectedPlatform={selectedPlatform}
                onSelectPlatform={setSelectedPlatform}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTransaction}
                onOpenNewTransaction={handleOpenCreate}
                periodLabel={currentDateRange.label}
              />
            </div>
          )}

          {/* Tab 2: Full Transactions Table View */}
          {activeTab === 'tabel' && (
            <div className="space-y-6">
              <TransactionTable
                records={periodFilteredRecords}
                selectedStreamer={selectedStreamer}
                onSelectStreamer={setSelectedStreamer}
                selectedPlatform={selectedPlatform}
                onSelectPlatform={setSelectedPlatform}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTransaction}
                onOpenNewTransaction={handleOpenCreate}
                periodLabel={currentDateRange.label}
              />
            </div>
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 dark:text-slate-400 no-print">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-display font-bold text-slate-800 dark:text-slate-200">
                StreamPay
              </span>
              <span aria-hidden="true">·</span>
              <span>Nata, Dona, Nina, Fawwas</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Powered By : Andi Triyanto
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[#EE4D2D] font-medium">Shopee Live</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#00A84F] dark:text-emerald-400 font-medium">
                Tokopedia Live
              </span>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => setIsClearModalOpen(true)}
                className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                Hapus Database
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Form Modal for Add/Edit */}
      <TransactionFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveTransaction}
        editingRecord={editingRecord}
      />

      {/* Clear Database Modal Protected with Master Password */}
      <ClearDatabaseModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirmClear={handleConfirmClearDatabase}
        onBackupJson={handleBackupJson}
        recordCount={records.length}
      />
    </div>
  );
}
