import React from 'react';
import { StreamerMonthlyStats, StreamerId } from '../types';
import { formatIDR } from '../utils/formatters';
import { StreamerAvatar } from './StreamerAvatar';
import { Trophy, Check } from 'lucide-react';

interface StreamerCardsGridProps {
  stats: StreamerMonthlyStats[];
  selectedStreamer: StreamerId | 'all';
  onSelectStreamer: (streamerId: StreamerId | 'all') => void;
  periodLabel: string;
}

export const StreamerCardsGrid: React.FC<StreamerCardsGridProps> = ({
  stats,
  selectedStreamer,
  onSelectStreamer,
  periodLabel,
}) => {
  const sortedStats = [...stats].sort((a, b) => b.totalIncome - a.totalIncome);

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Performa 4 Live Streamer
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {periodLabel} · Klik kartu untuk menyaring transaksi berdasarkan streamer
          </p>
        </div>

        {selectedStreamer !== 'all' && (
          <button
            onClick={() => onSelectStreamer('all')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Tampilkan semua streamer
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const rank = sortedStats.findIndex((s) => s.streamer.id === item.streamer.id) + 1;
          const isTop = rank === 1 && item.totalIncome > 0;
          const isSelected = selectedStreamer === item.streamer.id;

          return (
            <button
              key={item.streamer.id}
              type="button"
              onClick={() => onSelectStreamer(isSelected ? 'all' : item.streamer.id)}
              className={`text-left group relative p-5 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between overflow-hidden hover:-translate-y-0.5 ${
                isSelected
                  ? 'bg-white dark:bg-[#151A26] border-slate-900 dark:border-white ring-1 ring-slate-900 dark:ring-white'
                  : 'bg-white dark:bg-[#121620] border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Crisp top color indicator */}
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: item.streamer.color }}
              />

              {/* Profile Header */}
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3 min-w-0">
                  <StreamerAvatar
                    streamer={item.streamer}
                    size="lg"
                    className="ring-2 ring-slate-100 dark:ring-slate-800 group-hover:scale-[1.03] transition-transform duration-150"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                        {item.streamer.name}
                      </h3>
                      {isSelected && (
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {item.sessionCount} sesi
                      {item.totalOrders > 0 ? ` · ${item.totalOrders} order` : ''}
                    </p>
                  </div>
                </div>

                {/* Clean Typographic Rank */}
                <div
                  className={`inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums shrink-0 ${
                    isTop
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                  title={`Peringkat #${rank}`}
                >
                  {isTop && <Trophy className="w-3.5 h-3.5" />}
                  <span>#{rank}</span>
                </div>
              </div>

              {/* Total Omset */}
              <div className="mb-4">
                <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-0.5">
                  Total Omset
                </div>
                <div className="font-mono text-xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">
                  {formatIDR(item.totalIncome)}
                </div>
              </div>

              {/* Contribution Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Kontribusi</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    {item.percentageOfTotal.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.totalIncome > 0 ? Math.min(100, Math.max(item.percentageOfTotal, 4)) : 0}%`,
                      backgroundColor: item.streamer.color,
                    }}
                  />
                </div>
              </div>

              {/* Unboxed Platform Breakdown Split (Hairline Divider Only) */}
              <div className="grid grid-cols-2 gap-3 pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#EE4D2D]">Shopee</div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 truncate tabular-nums mt-0.5">
                    {formatIDR(item.shopeeIncome)}
                  </div>
                </div>
                <div className="min-w-0 pl-3 border-l border-slate-100 dark:border-slate-800/80">
                  <div className="text-[11px] font-semibold text-[#00A84F] dark:text-emerald-400">
                    Tokopedia
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 truncate tabular-nums mt-0.5">
                    {formatIDR(item.tokpedIncome)}
                  </div>
                </div>
              </div>

              {/* Average Footnote */}
              <div className="mt-3 pt-2.5 border-t border-slate-100/70 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>Rata-rata / sesi</span>
                <span className="font-mono font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {item.sessionCount > 0 ? formatIDR(Math.round(item.avgPerSession)) : '-'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
