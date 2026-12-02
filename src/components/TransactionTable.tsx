import React, { useState, useMemo } from 'react';
import { IncomeRecord, StreamerId, PlatformId } from '../types';
import { STREAMERS, STREAMER_LIST, PLATFORMS } from '../constants';
import { formatIDR, formatDateIndo } from '../utils/formatters';
import { StreamerAvatar } from './StreamerAvatar';
import {
  Search,
  Trash2,
  Edit2,
  ArrowUpDown,
  ReceiptText,
  Plus,
  X,
} from 'lucide-react';

interface TransactionTableProps {
  records: IncomeRecord[];
  selectedStreamer: StreamerId | 'all';
  onSelectStreamer: (streamerId: StreamerId | 'all') => void;
  selectedPlatform: PlatformId | 'all';
  onSelectPlatform: (platform: PlatformId | 'all') => void;
  onEdit: (record: IncomeRecord) => void;
  onDelete: (id: string) => void;
  onOpenNewTransaction: () => void;
  periodLabel?: string;
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  records,
  selectedStreamer,
  onSelectStreamer,
  selectedPlatform,
  onSelectPlatform,
  onEdit,
  onDelete,
  onOpenNewTransaction,
  periodLabel,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    let result = [...records];

    if (selectedStreamer !== 'all') {
      result = result.filter((r) => r.streamerId === selectedStreamer);
    }

    if (selectedPlatform !== 'all') {
      result = result.filter((r) => r.platform === selectedPlatform);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.sessionTitle?.toLowerCase().includes(q) ||
          r.notes?.toLowerCase().includes(q) ||
          r.receiptNumber?.toLowerCase().includes(q) ||
          STREAMERS[r.streamerId]?.name.toLowerCase().includes(q) ||
          r.amount.toString().includes(q) ||
          r.transactionDate.includes(q) ||
          r.inputDate.includes(q)
      );
    }

    result.sort((a, b) => {
      if (sortField === 'date') {
        const dateA = new Date(a.transactionDate).getTime();
        const dateB = new Date(b.transactionDate).getTime();
        return sortAsc ? dateA - dateB : dateB - dateA;
      } else {
        return sortAsc ? a.amount - b.amount : b.amount - a.amount;
      }
    });

    return result;
  }, [records, selectedStreamer, selectedPlatform, searchQuery, sortField, sortAsc]);

  const toggleSort = (field: 'date' | 'amount') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const totalFilteredAmount = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.amount, 0);
  }, [filteredRecords]);

  return (
    <section className="bg-white dark:bg-[#121620] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden transition-colors">
      {/* Header & Search */}
      <div className="p-5 sm:p-6 space-y-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white tracking-tight">
              Daftar Transaksi Masuk
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {periodLabel ? `${periodLabel} · ` : ''}
              {filteredRecords.length} transaksi ditampilkan
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari sesi, streamer, no ref, catatan..."
              className="w-full pl-10 pr-9 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs sm:text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Streamer & Platform Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => onSelectStreamer('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedStreamer === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua (4)
            </button>
            {STREAMER_LIST.map((st) => {
              const isSelected = selectedStreamer === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => onSelectStreamer(isSelected ? 'all' : st.id)}
                  className={`inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <StreamerAvatar streamer={st} size="xs" />
                  <span>{st.name}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl self-start md:self-auto">
            <button
              onClick={() => onSelectPlatform('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedPlatform === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua Kanal
            </button>
            <button
              onClick={() => onSelectPlatform('shopee')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedPlatform === 'shopee'
                  ? 'bg-[#FF5A1F] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#EE4D2D]'
              }`}
            >
              Shopee
            </button>
            <button
              onClick={() => onSelectPlatform('tokopedia')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedPlatform === 'tokopedia'
                  ? 'bg-[#00B853] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#00A84F]'
              }`}
            >
              Tokopedia
            </button>
          </div>
        </div>
      </div>

      {/* High-Density Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/30">
              <th className="py-3 pl-5 sm:pl-6 pr-4">
                <button
                  onClick={() => toggleSort('date')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Tanggal Sesi</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-3 px-4">Streamer</th>
              <th className="py-3 px-4">Platform</th>
              <th className="py-3 px-4">Sesi & Catatan</th>
              <th className="py-3 px-4">No. Ref</th>
              <th className="py-3 px-4 text-right">
                <button
                  onClick={() => toggleSort('amount')}
                  className="inline-flex items-center gap-1.5 justify-end hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Nominal Masuk</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="py-3 pl-4 pr-5 sm:pr-6 text-right no-print">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 px-6 text-center">
                  <div className="max-w-sm mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                      <ReceiptText className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display font-bold text-base text-slate-900 dark:text-white">
                        Belum ada transaksi di filter ini
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Ubah filter periode, streamer, atau langsung catat pendapatan sesi live terbaru Anda.
                      </p>
                    </div>
                    <button
                      onClick={onOpenNewTransaction}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-400 text-white dark:text-slate-950 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Input Uang Masuk</span>
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRecords.map((rec) => {
                const streamer = STREAMERS[rec.streamerId];
                const plat = PLATFORMS[rec.platform];
                const isConfirming = confirmDeleteId === rec.id;

                return (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-800/30 transition-colors group"
                  >
                    <td className="py-3.5 pl-5 sm:pl-6 pr-4 whitespace-nowrap">
                      <div className="font-semibold text-[13px] text-slate-900 dark:text-white tabular-nums">
                        {formatDateIndo(rec.transactionDate, false)}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        Input {formatDateIndo(rec.inputDate, false)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <StreamerAvatar streamer={streamer} size="xs" />
                        <span className="font-semibold text-[13px] text-slate-800 dark:text-slate-200">
                          {streamer?.name || rec.streamerId}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          rec.platform === 'shopee'
                            ? 'text-[#EE4D2D]'
                            : 'text-[#00A84F] dark:text-emerald-400'
                        }`}
                      >
                        {plat.shortName}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-[280px]">
                      <div className="font-medium text-[13px] text-slate-900 dark:text-slate-100 truncate">
                        {rec.sessionTitle}
                      </div>
                      {(rec.notes || (rec.orderCount && rec.orderCount > 0)) && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {rec.orderCount && rec.orderCount > 0 ? `${rec.orderCount} pesanan` : ''}
                          {rec.orderCount && rec.orderCount > 0 && rec.notes ? ' · ' : ''}
                          {rec.notes || ''}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      {rec.receiptNumber || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="font-mono font-bold text-[13px] sm:text-sm text-slate-900 dark:text-white tabular-nums">
                        {formatIDR(rec.amount)}
                      </span>
                    </td>

                    <td className="py-3.5 pl-4 pr-5 sm:pr-6 text-right whitespace-nowrap no-print">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              onDelete(rec.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            onClick={() => onEdit(rec)}
                            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            title="Edit Transaksi"
                            aria-label="Edit Transaksi"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(rec.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Transaksi"
                            aria-label="Hapus Transaksi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Subtotal Footer */}
      {filteredRecords.length > 0 && (
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Menampilkan <strong className="text-slate-800 dark:text-slate-200">{filteredRecords.length}</strong> transaksi
          </span>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">Subtotal Terfilter</span>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
              {formatIDR(totalFilteredAmount)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
