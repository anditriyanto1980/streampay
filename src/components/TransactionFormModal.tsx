import React, { useState, useEffect } from 'react';
import { X, Check, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { IncomeRecord, StreamerId } from '../types';
import { STREAMER_LIST, QUICK_NOMINAL_BUTTONS, SESSION_PRESETS } from '../constants';
import {
  getTodayDateString,
  formatIDR,
  parseRawNumberInput,
  formatNumber,
} from '../utils/formatters';
import { StreamerAvatar } from './StreamerAvatar';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    records: Array<Omit<IncomeRecord, 'id' | 'createdAt'>>,
    existingId?: string
  ) => void;
  editingRecord?: IncomeRecord | null;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingRecord,
}) => {
  const [inputDate, setInputDate] = useState<string>(getTodayDateString());
  const [transactionDate, setTransactionDate] = useState<string>(getTodayDateString());
  const [streamerId, setStreamerId] = useState<StreamerId>('nata');
  const [sessionTitle, setSessionTitle] = useState<string>('Sesi Siang (13:00 - 16:00)');
  const [notes, setNotes] = useState<string>('');

  // Shopee fields
  const [enableShopee, setEnableShopee] = useState<boolean>(true);
  const [shopeeAmount, setShopeeAmount] = useState<number>(0);
  const [shopeeAmountDisplay, setShopeeAmountDisplay] = useState<string>('');
  const [shopeeOrderCount, setShopeeOrderCount] = useState<string>('');
  const [shopeeReceiptNumber, setShopeeReceiptNumber] = useState<string>('');

  // Tokopedia fields
  const [enableTokped, setEnableTokped] = useState<boolean>(true);
  const [tokpedAmount, setTokpedAmount] = useState<number>(0);
  const [tokpedAmountDisplay, setTokpedAmountDisplay] = useState<string>('');
  const [tokpedOrderCount, setTokpedOrderCount] = useState<string>('');
  const [tokpedReceiptNumber, setTokpedReceiptNumber] = useState<string>('');

  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (editingRecord) {
      setInputDate(editingRecord.inputDate);
      setTransactionDate(editingRecord.transactionDate);
      setStreamerId(editingRecord.streamerId);
      setSessionTitle(editingRecord.sessionTitle || '');
      setNotes(editingRecord.notes || '');

      if (editingRecord.platform === 'shopee') {
        setEnableShopee(true);
        setShopeeAmount(editingRecord.amount);
        setShopeeAmountDisplay(formatNumber(editingRecord.amount));
        setShopeeOrderCount(editingRecord.orderCount ? String(editingRecord.orderCount) : '');
        setShopeeReceiptNumber(editingRecord.receiptNumber || '');

        setEnableTokped(false);
        setTokpedAmount(0);
        setTokpedAmountDisplay('');
        setTokpedOrderCount('');
        setTokpedReceiptNumber('');
      } else {
        setEnableTokped(true);
        setTokpedAmount(editingRecord.amount);
        setTokpedAmountDisplay(formatNumber(editingRecord.amount));
        setTokpedOrderCount(editingRecord.orderCount ? String(editingRecord.orderCount) : '');
        setTokpedReceiptNumber(editingRecord.receiptNumber || '');

        setEnableShopee(false);
        setShopeeAmount(0);
        setShopeeAmountDisplay('');
        setShopeeOrderCount('');
        setShopeeReceiptNumber('');
      }
    } else {
      setInputDate(getTodayDateString());
      setTransactionDate(getTodayDateString());
      setStreamerId('nata');
      setSessionTitle('Sesi Siang (13:00 - 16:00)');
      setNotes('');

      setEnableShopee(true);
      setShopeeAmount(0);
      setShopeeAmountDisplay('');
      setShopeeOrderCount('');
      setShopeeReceiptNumber('');

      setEnableTokped(true);
      setTokpedAmount(0);
      setTokpedAmountDisplay('');
      setTokpedOrderCount('');
      setTokpedReceiptNumber('');
    }
    setErrorMsg('');
  }, [editingRecord, isOpen]);

  const handleShopeeChange = (val: string) => {
    const num = parseRawNumberInput(val);
    setShopeeAmount(num);
    setShopeeAmountDisplay(num > 0 ? formatNumber(num) : '');
  };

  const handleQuickAddShopee = (val: number) => {
    const next = shopeeAmount + val;
    setShopeeAmount(next);
    setShopeeAmountDisplay(formatNumber(next));
  };

  const handleTokpedChange = (val: string) => {
    const num = parseRawNumberInput(val);
    setTokpedAmount(num);
    setTokpedAmountDisplay(num > 0 ? formatNumber(num) : '');
  };

  const handleQuickAddTokped = (val: number) => {
    const next = tokpedAmount + val;
    setTokpedAmount(next);
    setTokpedAmountDisplay(formatNumber(next));
  };

  const totalCalculated =
    (enableShopee ? shopeeAmount : 0) + (enableTokped ? tokpedAmount : 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!transactionDate) {
      setErrorMsg('Harap tentukan tanggal sesi transaksi.');
      return;
    }

    const itemsToSave: Array<Omit<IncomeRecord, 'id' | 'createdAt'>> = [];

    if (enableShopee && shopeeAmount > 0) {
      itemsToSave.push({
        inputDate: inputDate || getTodayDateString(),
        transactionDate: transactionDate || getTodayDateString(),
        streamerId,
        platform: 'shopee',
        amount: shopeeAmount,
        sessionTitle: sessionTitle.trim() || 'Sesi Live Reguler',
        orderCount: shopeeOrderCount ? parseInt(shopeeOrderCount, 10) : undefined,
        receiptNumber: shopeeReceiptNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }

    if (enableTokped && tokpedAmount > 0) {
      itemsToSave.push({
        inputDate: inputDate || getTodayDateString(),
        transactionDate: transactionDate || getTodayDateString(),
        streamerId,
        platform: 'tokopedia',
        amount: tokpedAmount,
        sessionTitle: sessionTitle.trim() || 'Sesi Live Reguler',
        orderCount: tokpedOrderCount ? parseInt(tokpedOrderCount, 10) : undefined,
        receiptNumber: tokpedReceiptNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }

    if (itemsToSave.length === 0) {
      setErrorMsg(
        'Masukkan nominal uang masuk minimal untuk salah satu platform (Shopee atau Tokopedia lebih dari Rp 0).'
      );
      return;
    }

    onSave(itemsToSave, editingRecord?.id);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-white dark:bg-[#121620] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-auto overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Clean Studio Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white tracking-tight">
                  {editingRecord
                    ? `Edit Transaksi · ${editingRecord.platform === 'shopee' ? 'Shopee Live' : 'Tokopedia Live'}`
                    : 'Input Uang Masuk Live Streaming'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Nominal Shopee Live dan Tokopedia Live dapat diisi dengan angka berbeda sekaligus
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto">
              {errorMsg && (
                <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium rounded-xl">
                  {errorMsg}
                </div>
              )}

              {/* 1. Streamer Selector with Bespoke Studio Portraits */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Live Streamer
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {STREAMER_LIST.map((st) => {
                    const isSelected = streamerId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStreamerId(st.id)}
                        className={`p-3 rounded-xl border transition-all flex items-center gap-3 relative cursor-pointer text-left ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                            : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <StreamerAvatar streamer={st} size="sm" />
                        <span className="font-display font-bold text-sm truncate">{st.name}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 ml-auto shrink-0 stroke-[2.5]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tanggal Sesi Live
                  </label>
                  <input
                    type="date"
                    required
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tanggal Pencatatan
                  </label>
                  <input
                    type="date"
                    value={inputDate}
                    onChange={(e) => setInputDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              {/* 3. Dual Platform Inputs Side-by-Side */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nominal Uang Masuk Per Platform
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Bisa diisi salah satu atau keduanya berbeda
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Shopee Column */}
                  <div
                    className={`p-4 rounded-2xl border transition-all space-y-3 ${
                      enableShopee
                        ? 'bg-orange-50/40 dark:bg-orange-950/15 border-orange-200/90 dark:border-orange-900/60'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-sm text-[#EE4D2D]">
                        Shopee Live
                      </span>
                      {!editingRecord && (
                        <button
                          type="button"
                          onClick={() => {
                            setEnableShopee(!enableShopee);
                            if (enableShopee) {
                              setShopeeAmount(0);
                              setShopeeAmountDisplay('');
                            }
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          {enableShopee ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      )}
                    </div>

                    {enableShopee && (
                      <div className="space-y-2.5">
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-[#EE4D2D] text-sm">
                            Rp
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={shopeeAmountDisplay}
                            onChange={(e) => handleShopeeChange(e.target.value)}
                            placeholder="0"
                            className="w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-900/80 rounded-xl font-mono text-lg font-bold text-slate-900 dark:text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] tabular-nums"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {QUICK_NOMINAL_BUTTONS.slice(0, 5).map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() => handleQuickAddShopee(btn.value)}
                              className="px-2 py-1 text-[11px] font-semibold bg-white dark:bg-slate-900 hover:bg-orange-100/70 dark:hover:bg-orange-950/60 text-slate-700 dark:text-slate-300 border border-orange-200/80 dark:border-orange-900/60 rounded-lg transition-colors cursor-pointer"
                            >
                              {btn.label}
                            </button>
                          ))}
                          {shopeeAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setShopeeAmount(0);
                                setShopeeAmountDisplay('');
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500 ml-auto cursor-pointer"
                              title="Reset nominal Shopee"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <input
                            type="number"
                            min="0"
                            value={shopeeOrderCount}
                            onChange={(e) => setShopeeOrderCount(e.target.value)}
                            placeholder="Jml checkout"
                            className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                          />
                          <input
                            type="text"
                            value={shopeeReceiptNumber}
                            onChange={(e) => setShopeeReceiptNumber(e.target.value)}
                            placeholder="No. Ref (opsional)"
                            className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tokopedia Column */}
                  <div
                    className={`p-4 rounded-2xl border transition-all space-y-3 ${
                      enableTokped
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200/90 dark:border-emerald-900/60'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-sm text-[#00A84F] dark:text-emerald-400">
                        Tokopedia Live
                      </span>
                      {!editingRecord && (
                        <button
                          type="button"
                          onClick={() => {
                            setEnableTokped(!enableTokped);
                            if (enableTokped) {
                              setTokpedAmount(0);
                              setTokpedAmountDisplay('');
                            }
                          }}
                          className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          {enableTokped ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      )}
                    </div>

                    {enableTokped && (
                      <div className="space-y-2.5">
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-[#00A84F] dark:text-emerald-400 text-sm">
                            Rp
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={tokpedAmountDisplay}
                            onChange={(e) => handleTokpedChange(e.target.value)}
                            placeholder="0"
                            className="w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/80 rounded-xl font-mono text-lg font-bold text-slate-900 dark:text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00B853] tabular-nums"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {QUICK_NOMINAL_BUTTONS.slice(0, 5).map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() => handleQuickAddTokped(btn.value)}
                              className="px-2 py-1 text-[11px] font-semibold bg-white dark:bg-slate-900 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-300 border border-emerald-200/80 dark:border-emerald-900/60 rounded-lg transition-colors cursor-pointer"
                            >
                              {btn.label}
                            </button>
                          ))}
                          {tokpedAmount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setTokpedAmount(0);
                                setTokpedAmountDisplay('');
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500 ml-auto cursor-pointer"
                              title="Reset nominal Tokopedia"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <input
                            type="number"
                            min="0"
                            value={tokpedOrderCount}
                            onChange={(e) => setTokpedOrderCount(e.target.value)}
                            placeholder="Jml checkout"
                            className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                          />
                          <input
                            type="text"
                            value={tokpedReceiptNumber}
                            onChange={(e) => setTokpedReceiptNumber(e.target.value)}
                            placeholder="No. Ref (opsional)"
                            className="px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Session & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Sesi Live Streaming
                  </label>
                  <input
                    type="text"
                    value={sessionTitle}
                    onChange={(e) => setSessionTitle(e.target.value)}
                    placeholder="Contoh: Sesi Siang (13:00 - 16:00)"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {SESSION_PRESETS.slice(0, 4).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSessionTitle(preset)}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        {preset.split(' (')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Catatan / Promo (Opsional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Flash Sale Payday, Bundling Skincare"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                  />
                </div>
              </div>

              {/* Sticky-style Summary & Actions Footer */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Total Gabungan Sesi Ini
                  </div>
                  <div className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatIDR(totalCalculated)}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-400 text-white dark:text-slate-950 active:scale-[0.98] font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>{editingRecord ? 'Simpan Perubahan' : 'Simpan Data'}</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
