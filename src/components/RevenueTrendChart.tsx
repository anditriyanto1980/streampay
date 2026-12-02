import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  ComposedChart,
} from 'recharts';
import { IncomeRecord, StreamerId } from '../types';
import { STREAMERS, STREAMER_LIST, MONTH_NAMES_ID } from '../constants';
import { formatIDR } from '../utils/formatters';
import { StreamerAvatar } from './StreamerAvatar';
import {
  TrendingUp,
  TrendingDown,
  Box,
  ChevronDown,
  ChevronUp,
  Cylinder,
  Activity,
} from 'lucide-react';

interface RevenueTrendChartProps {
  records: IncomeRecord[];
  selectedYear: number;
  onYearChange?: (year: number) => void;
}

export type GraphicType = '3d-bar' | '3d-cylinder' | 'line';
export type ChartViewMode = 'streamers' | 'platforms' | 'total';

function adjustBrightness(hex: string, percent: number): string {
  if (!hex || !hex.startsWith('#')) return hex;
  const num = parseInt(hex.replace('#', ''), 16);
  if (isNaN(num)) return hex;
  let r = (num >> 16) + Math.round(255 * (percent / 100));
  let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
  let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// 1. Isometric 3D Bar Shape
const Isometric3DBarShape = (props: any) => {
  const { x, y, width, height, fill, color = fill || '#4F46E5' } = props;
  if (isNaN(x) || isNaN(y) || isNaN(width)) return null;

  const depthX = Math.max(3, Math.min(width * 0.42, 11));
  const depthY = Math.max(2, Math.min(depthX * 0.58, 7));

  if (!height || height <= 2) {
    const topPoints = `${x},${y} ${x + depthX},${y - depthY} ${x + width + depthX},${y - depthY} ${x + width},${y}`;
    return (
      <g opacity={0.28}>
        <polygon points={topPoints} fill="#cbd5e1" stroke="#94a3b8" strokeWidth={0.5} />
      </g>
    );
  }

  const frontColor = color;
  const topColor = adjustBrightness(color, 30);
  const sideColor = adjustBrightness(color, -26);
  const gradId = `front-grad-${color.replace('#', '')}-${Math.round(x)}`;

  const topPoints = `${x},${y} ${x + depthX},${y - depthY} ${x + width + depthX},${y - depthY} ${x + width},${y}`;
  const sidePoints = `${x + width},${y} ${x + width + depthX},${y - depthY} ${x + width + depthX},${y + height - depthY} ${x + width},${y + height}`;
  const shadowPoints = `${x},${y + height} ${x + depthX * 1.2},${y + height - depthY * 0.3} ${x + width + depthX * 1.3},${y + height + depthY * 0.4} ${x + width},${y + height + 3}`;

  return (
    <g className="cursor-pointer transition-opacity duration-150 hover:opacity-90">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={adjustBrightness(frontColor, 12)} />
          <stop offset="100%" stopColor={frontColor} />
        </linearGradient>
      </defs>
      <polygon points={shadowPoints} fill="rgba(15, 23, 42, 0.14)" />
      <rect x={x} y={y} width={width} height={height} fill={`url(#${gradId})`} rx={0.5} />
      <line
        x1={x + 0.75}
        y1={y}
        x2={x + 0.75}
        y2={y + height}
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth={0.75}
      />
      <polygon points={sidePoints} fill={sideColor} />
      <polygon
        points={topPoints}
        fill={topColor}
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth={0.75}
      />
    </g>
  );
};

// 2. Cylinder 3D Pillar Shape
const Cylinder3DBarShape = (props: any) => {
  const { x, y, width, height, fill, color = fill || '#4F46E5' } = props;
  if (isNaN(x) || isNaN(y) || isNaN(width)) return null;

  const rx = width / 2;
  const ry = Math.max(2.5, Math.min(rx * 0.36, 7));
  const cx = x + rx;

  if (!height || height <= 2) {
    return (
      <g opacity={0.28}>
        <ellipse cx={cx} cy={y} rx={rx} ry={ry} fill="#cbd5e1" stroke="#94a3b8" strokeWidth={0.5} />
      </g>
    );
  }

  const topColor = adjustBrightness(color, 34);
  const darkColor = adjustBrightness(color, -28);
  const gradId = `cyl-grad-${color.replace('#', '')}-${Math.round(x)}`;

  return (
    <g className="cursor-pointer transition-opacity duration-150 hover:opacity-90">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={darkColor} />
          <stop offset="28%" stopColor={adjustBrightness(color, 8)} />
          <stop offset="65%" stopColor={adjustBrightness(color, 24)} />
          <stop offset="100%" stopColor={darkColor} />
        </linearGradient>
      </defs>
      <ellipse
        cx={cx + 1}
        cy={y + height + 1}
        rx={rx * 1.15}
        ry={ry * 1.1}
        fill="rgba(15, 23, 42, 0.14)"
      />
      <path
        d={`M ${x} ${y} L ${x} ${y + height} A ${rx} ${ry} 0 0 0 ${x + width} ${y + height} L ${x + width} ${y} Z`}
        fill={`url(#${gradId})`}
      />
      <ellipse cx={cx} cy={y + height} rx={rx} ry={ry} fill={color} opacity={0.65} />
      <ellipse
        cx={cx}
        cy={y}
        rx={rx}
        ry={ry}
        fill={topColor}
        stroke="rgba(255, 255, 255, 0.6)"
        strokeWidth={0.75}
      />
    </g>
  );
};

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({
  records,
  selectedYear,
  onYearChange,
}) => {
  const [graphicType, setGraphicType] = useState<GraphicType>('3d-bar');
  const [viewMode, setChartViewMode] = useState<ChartViewMode>('streamers');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [activeStreamers, setActiveStreamers] = useState<Record<StreamerId, boolean>>({
    nata: true,
    dona: true,
    nina: true,
    fawwas: true,
  });

  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    yearsSet.add(selectedYear);
    yearsSet.add(new Date().getFullYear());
    records.forEach((r) => {
      if (r.transactionDate) {
        const y = parseInt(r.transactionDate.split('-')[0], 10);
        if (!isNaN(y)) yearsSet.add(y);
      }
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [records, selectedYear]);

  const monthlyData = useMemo(() => {
    return MONTH_NAMES_ID.map((name, idx) => {
      const monthNum = idx + 1;
      const monthRecords = records.filter((r) => {
        if (!r.transactionDate) return false;
        const [y, m] = r.transactionDate.split('-').map(Number);
        return y === selectedYear && m === monthNum;
      });

      const total = monthRecords.reduce((sum, r) => sum + r.amount, 0);
      const shopee = monthRecords
        .filter((r) => r.platform === 'shopee')
        .reduce((sum, r) => sum + r.amount, 0);
      const tokped = monthRecords
        .filter((r) => r.platform === 'tokopedia')
        .reduce((sum, r) => sum + r.amount, 0);

      const nata = monthRecords
        .filter((r) => r.streamerId === 'nata')
        .reduce((sum, r) => sum + r.amount, 0);
      const dona = monthRecords
        .filter((r) => r.streamerId === 'dona')
        .reduce((sum, r) => sum + r.amount, 0);
      const nina = monthRecords
        .filter((r) => r.streamerId === 'nina')
        .reduce((sum, r) => sum + r.amount, 0);
      const fawwas = monthRecords
        .filter((r) => r.streamerId === 'fawwas')
        .reduce((sum, r) => sum + r.amount, 0);

      return {
        monthIndex: monthNum,
        monthName: name.slice(0, 3),
        fullMonthName: name,
        total,
        shopee,
        tokped,
        nata,
        dona,
        nina,
        fawwas,
        sessionCount: monthRecords.length,
      };
    });
  }, [records, selectedYear]);

  const yearSummary = useMemo(() => {
    const totalYear = monthlyData.reduce((sum, m) => sum + m.total, 0);
    const monthsWithIncome = monthlyData.filter((m) => m.total > 0);
    const avgMonthly =
      monthsWithIncome.length > 0 ? totalYear / monthsWithIncome.length : 0;

    let bestMonth = monthlyData[0];
    monthlyData.forEach((m) => {
      if (m.total > bestMonth.total) {
        bestMonth = m;
      }
    });

    const currentMonthIndex = new Date().getMonth() + 1;
    const currentMonthData = monthlyData[currentMonthIndex - 1] || { total: 0 };
    const prevMonthData =
      currentMonthIndex > 1 ? monthlyData[currentMonthIndex - 2] : { total: 0 };

    let momGrowthPercent = 0;
    if (prevMonthData.total > 0) {
      momGrowthPercent =
        ((currentMonthData.total - prevMonthData.total) / prevMonthData.total) * 100;
    }

    return {
      totalYear,
      avgMonthly,
      bestMonth,
      momGrowthPercent,
    };
  }, [monthlyData]);

  const toggleStreamer = (id: StreamerId) => {
    setActiveStreamers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0]?.payload;
      return (
        <div className="bg-slate-950/95 text-white p-3.5 rounded-xl shadow-2xl border border-slate-800 text-xs backdrop-blur-md min-w-[220px]">
          <div className="font-display font-bold text-sm mb-2 text-white flex items-center justify-between border-b border-slate-800 pb-2">
            <span>
              {dataPoint?.fullMonthName} {selectedYear}
            </span>
            <span className="font-sans text-[11px] font-medium text-slate-400">
              {dataPoint?.sessionCount || 0} sesi
            </span>
          </div>

          <div className="space-y-1.5">
            {payload.map((entry: any, index: number) => (
              <div
                key={`item-${index}`}
                className="flex items-center justify-between gap-4 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: entry.color || entry.fill }}
                  />
                  {entry.name}
                </span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  {formatIDR(entry.value || 0)}
                </span>
              </div>
            ))}
          </div>

          {dataPoint && dataPoint.total > 0 && viewMode !== 'total' && (
            <div className="border-t border-slate-800 mt-2.5 pt-2 flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Total Bulan</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {formatIDR(dataPoint.total)}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  const renderBarShape = (color: string) => {
    if (graphicType === '3d-cylinder') {
      return (barProps: any) => <Cylinder3DBarShape {...barProps} color={color} />;
    }
    return (barProps: any) => <Isometric3DBarShape {...barProps} color={color} />;
  };

  return (
    <section className="bg-white dark:bg-[#121620] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden transition-colors">
      {/* Header Row */}
      <div className="px-5 sm:px-6 pt-5 sm:pt-6 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Tren Pendapatan Bulanan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tahun {selectedYear} · Perbandingan omset bulanan antar live streamer dan platform
          </p>
        </div>

        {/* Graphic Switcher + Year + Collapse */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setGraphicType('3d-bar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                graphicType === '3d-bar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Grafik Batang 3D Isometrik"
            >
              <Box className="w-3.5 h-3.5" />
              <span>Batang 3D</span>
            </button>
            <button
              onClick={() => setGraphicType('3d-cylinder')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                graphicType === '3d-cylinder'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Grafik Pilar Silinder 3D"
            >
              <Cylinder className="w-3.5 h-3.5" />
              <span>Silinder 3D</span>
            </button>
            <button
              onClick={() => setGraphicType('line')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                graphicType === 'line'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Grafik Garis Tren"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Garis</span>
            </button>
          </div>

          {onYearChange && (
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800/80 border border-transparent hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white cursor-pointer"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  Tahun {y}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title={isExpanded ? 'Sembunyikan Grafik' : 'Tampilkan Grafik'}
            aria-label={isExpanded ? 'Sembunyikan Grafik' : 'Tampilkan Grafik'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div>
          {/* Unboxed Horizontal Year Insights Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-100 dark:divide-slate-800/80 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30">
            <div className="px-5 py-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Total Omset {selectedYear}
              </div>
              <div className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {formatIDR(yearSummary.totalYear)}
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Rata-rata / Bulan Aktif
              </div>
              <div className="font-mono text-sm sm:text-base font-bold text-indigo-600 dark:text-indigo-400 tabular-nums mt-0.5">
                {formatIDR(Math.round(yearSummary.avgMonthly))}
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Bulan Tertinggi
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5 tabular-nums">
                {yearSummary.bestMonth.total > 0
                  ? `${yearSummary.bestMonth.fullMonthName} · ${formatIDR(yearSummary.bestMonth.total)}`
                  : 'Belum ada data'}
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Pertumbuhan MoM
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold mt-0.5 font-mono tabular-nums">
                {yearSummary.momGrowthPercent >= 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />+{yearSummary.momGrowthPercent.toFixed(1)}%
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    {yearSummary.momGrowthPercent.toFixed(1)}%
                  </span>
                )}
                <span className="font-sans text-[11px] font-normal text-slate-400">
                  vs bulan lalu
                </span>
              </div>
            </div>
          </div>

          {/* Mode Tabs & Streamer Filter Toolbar */}
          <div className="px-5 sm:px-6 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start">
              <button
                onClick={() => setChartViewMode('streamers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  viewMode === 'streamers'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Per Streamer (4)
              </button>
              <button
                onClick={() => setChartViewMode('platforms')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  viewMode === 'platforms'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Shopee vs Tokopedia
              </button>
              <button
                onClick={() => setChartViewMode('total')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  viewMode === 'total'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Total Keseluruhan
              </button>
            </div>

            {viewMode === 'streamers' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {STREAMER_LIST.map((st) => {
                  const isActive = activeStreamers[st.id];
                  return (
                    <button
                      key={st.id}
                      onClick={() => toggleStreamer(st.id)}
                      className={`inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                        isActive
                          ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
                          : 'opacity-45 bg-slate-100 dark:bg-slate-800/60 border-transparent text-slate-500 line-through'
                      }`}
                      style={{
                        borderColor: isActive ? st.color : 'transparent',
                      }}
                    >
                      <StreamerAvatar streamer={st} size="xs" />
                      <span>{st.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {viewMode === 'platforms' && (
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-[#EE4D2D]">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#FF5A1F]" />
                  Shopee Live
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#00A84F] dark:text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#00B853]" />
                  Tokopedia Live
                </span>
              </div>
            )}
          </div>

          {/* Chart Viewport */}
          <div className="px-3 sm:px-5 pb-6 pt-4 h-80 sm:h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {graphicType === 'line' ? (
                viewMode === 'total' ? (
                  <ComposedChart
                    data={monthlyData}
                    margin={{ top: 18, right: 16, left: 4, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="totalRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                    <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) =>
                        val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Total Pendapatan"
                      fill="url(#totalRevenueGrad)"
                      stroke="#4F46E5"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#4F46E5', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6, fill: '#4F46E5' }}
                    />
                  </ComposedChart>
                ) : viewMode === 'platforms' ? (
                  <LineChart
                    data={monthlyData}
                    margin={{ top: 18, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                    <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) =>
                        val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="top"
                      height={32}
                      iconType="circle"
                      formatter={(val) => (
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {val}
                        </span>
                      )}
                    />
                    <Line
                      type="monotone"
                      dataKey="shopee"
                      name="Shopee Live"
                      stroke="#FF5A1F"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#FF5A1F', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="tokped"
                      name="Tokopedia Live"
                      stroke="#00B853"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#00B853', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                ) : (
                  <LineChart
                    data={monthlyData}
                    margin={{ top: 18, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                    <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) =>
                        val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                      }
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="top"
                      height={32}
                      iconType="circle"
                      formatter={(val) => (
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {val}
                        </span>
                      )}
                    />
                    {STREAMER_LIST.map(
                      (st) =>
                        activeStreamers[st.id] && (
                          <Line
                            key={st.id}
                            type="monotone"
                            dataKey={st.id}
                            name={st.name}
                            stroke={st.color}
                            strokeWidth={2.5}
                            dot={{ r: 3.5, fill: st.color, strokeWidth: 2, stroke: '#ffffff' }}
                            activeDot={{ r: 6 }}
                          />
                        )
                    )}
                  </LineChart>
                )
              ) : viewMode === 'total' ? (
                <ComposedChart
                  data={monthlyData}
                  margin={{ top: 24, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                  <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                    }
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                  <Bar
                    dataKey="total"
                    name="Total Pendapatan"
                    shape={renderBarShape('#4F46E5')}
                    maxBarSize={44}
                  />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Garis Tren"
                    stroke="#E11D48"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#E11D48', strokeWidth: 2, stroke: '#ffffff' }}
                  />
                </ComposedChart>
              ) : viewMode === 'platforms' ? (
                <BarChart
                  data={monthlyData}
                  margin={{ top: 24, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                  <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                    }
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                  <Legend
                    verticalAlign="top"
                    height={32}
                    formatter={(val) => (
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {val}
                      </span>
                    )}
                  />
                  <Bar
                    dataKey="shopee"
                    name="Shopee Live"
                    shape={renderBarShape('#FF5A1F')}
                    maxBarSize={30}
                  />
                  <Bar
                    dataKey="tokped"
                    name="Tokopedia Live"
                    shape={renderBarShape('#00B853')}
                    maxBarSize={30}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={monthlyData}
                  margin={{ top: 24, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                  <XAxis dataKey="monthName" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      val >= 1000000 ? `${(val / 1000000).toFixed(0)}Jt` : `${val}`
                    }
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                  <Legend
                    verticalAlign="top"
                    height={32}
                    formatter={(val) => (
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {val}
                      </span>
                    )}
                  />
                  {STREAMER_LIST.map(
                    (st) =>
                      activeStreamers[st.id] && (
                        <Bar
                          key={st.id}
                          dataKey={st.id}
                          name={st.name}
                          shape={renderBarShape(st.color)}
                          maxBarSize={18}
                        />
                      )
                  )}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};
