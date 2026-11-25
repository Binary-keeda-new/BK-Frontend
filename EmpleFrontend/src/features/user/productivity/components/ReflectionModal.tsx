"use client";

import React, { useState, useMemo } from "react";
import { X, Plus, Trash2, Smile, Frown, Filter } from "lucide-react";

export type ReflectionItem = {
  _id: string;
  type: "good" | "bad";
  text: string;
  dateKey: string;
  createdAt: string;
};

interface ReflectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "good" | "bad";
  items: ReflectionItem[];
  canAddToday: boolean;
  onAdd: (text: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

const MONTH_NAMES = [
  "All Months",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function ReflectionModal({
  isOpen,
  onClose,
  type,
  items,
  canAddToday,
  onAdd,
  onDelete,
  loading,
}: ReflectionModalProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [inputText, setInputText] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isGood = type === "good";
  const title = isGood ? "Good Things" : "Bad Things";
  const actionLabel = isGood ? "Good Thing of the Day" : "Bad Thing of the Day";
  const placeholder = isGood
    ? "What went well today? What are you grateful for?"
    : "What went wrong or frustrated you today?";
  const accentColor = isGood ? "#22c55e" : "#ef4444";
  const accentBg = isGood ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)";
  const accentBorder = isGood ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)";

  // Filter items by type first
  const typeItems = useMemo(() => {
    return items.filter((i) => i.type === type);
  }, [items, type]);

  // Extract available years from entries
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    const currentYear = new Date().getFullYear().toString();
    years.add(currentYear);
    typeItems.forEach((item) => {
      const year = item.dateKey ? item.dateKey.split("-")[0] : new Date(item.createdAt).getFullYear().toString();
      if (year) years.add(year);
    });
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [typeItems]);

  // Filter by selected month and year
  const filteredItems = useMemo(() => {
    return typeItems.filter((item) => {
      const parts = item.dateKey ? item.dateKey.split("-") : [];
      const itemYear = parts[0] || new Date(item.createdAt).getFullYear().toString();
      const itemMonth = parts[1]
        ? parseInt(parts[1], 10).toString()
        : (new Date(item.createdAt).getMonth() + 1).toString();

      if (selectedYear !== "all" && itemYear !== selectedYear) return false;
      if (selectedMonth !== "all" && itemMonth !== selectedMonth) return false;
      return true;
    });
  }, [typeItems, selectedYear, selectedMonth]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!inputText.trim()) return;
    setSubmitting(true);
    const success = await onAdd(inputText.trim());
    setSubmitting(false);
    if (success) {
      setInputText("");
      setIsAdding(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    await onDelete(id);
    setDeleteConfirmId(null);
  };

  const formatDateDisplay = (dateKey: string, createdAt: string) => {
    try {
      if (dateKey) {
        const [y, m, d] = dateKey.split("-").map(Number);
        const date = new Date(y, m - 1, d);
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
      return new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateKey || createdAt;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl max-h-[85vh] flex flex-col rounded-3xl bg-[#141724] border border-[#26324a] shadow-2xl overflow-hidden"
        style={{
          boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 30px ${accentBg}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#26324a]/80 bg-[#161a29]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: accentBg, color: accentColor }}
            >
              {isGood ? <Smile size={22} /> : <Frown size={22} />}
            </div>
            <div>
              <h2 className="text-white text-lg font-bold tracking-tight">{title}</h2>
              <p className="text-xs text-gray-400">1 entry allowed per calendar day</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Bar: Add Button + Month/Year Filters */}
        <div className="px-6 py-4 border-b border-[#26324a]/60 bg-[#121520] flex flex-wrap items-center justify-between gap-3">
          {/* Add Entry Button with ONLY single + sign */}
          {canAddToday ? (
            <button
              onClick={() => setIsAdding((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-md hover:-translate-y-0.5 active:translate-y-0"
              style={{
                backgroundColor: isGood ? "#22c55e" : "#ef4444",
                color: "#0b0d14",
              }}
            >
              <Plus size={16} strokeWidth={2.8} />
              <span>{actionLabel}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accentColor }} />
              <span>Today&apos;s entry recorded</span>
            </div>
          )}

          {/* Month / Year Filters */}
          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Filter size={13} className="text-gray-500" />
            </div>

            {/* Month Filter */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-[#1a1e2e] border border-[#26324a] text-gray-300 text-xs rounded-xl px-2.5 py-1.5 outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Months</option>
              {MONTH_NAMES.slice(1).map((m, idx) => (
                <option key={m} value={(idx + 1).toString()}>
                  {m}
                </option>
              ))}
            </select>

            {/* Year Filter */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-[#1a1e2e] border border-[#26324a] text-gray-300 text-xs rounded-xl px-2.5 py-1.5 outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Input Drawer (When adding) */}
        {isAdding && canAddToday && (
          <div className="px-6 py-4 bg-[#181c2b] border-b border-[#26324a] animate-in fade-in slide-in-from-top-2 duration-200">
            <label className="block text-xs font-medium text-gray-300 mb-2">
              Today&apos;s Entry:
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={placeholder}
              rows={3}
              maxLength={1000}
              className="w-full bg-[#12141f] border border-[#2a3038] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-[#3b82f6] transition-colors resize-none"
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-[11px] text-gray-400">
                {inputText.length}/1000 characters
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setInputText("");
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={submitting || !inputText.trim()}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity disabled:opacity-40 cursor-pointer"
                  style={{
                    backgroundColor: isGood ? "#16a34a" : "#dc2626",
                  }}
                >
                  {submitting ? "Saving..." : "Save Entry"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Entries List / Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 custom-scrollbar">
          {loading && filteredItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">Loading entries...</div>
          ) : filteredItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                style={{ backgroundColor: accentBg, color: accentColor }}
              >
                {isGood ? <Smile size={24} /> : <Frown size={24} />}
              </div>
              <p className="text-sm font-medium text-gray-300">No reflections found</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                {selectedMonth !== "all" || selectedYear !== "all"
                  ? "Try changing your month/year filters to view older entries."
                  : isGood
                  ? "Record your first win today to build a lasting streak of gratitude."
                  : "Track setbacks constructively to identify patterns and overcome them."}
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item._id}
                className="group relative flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#161a29] border border-[#22293d] hover:border-[#2f3952] transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: accentColor }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-100 whitespace-pre-wrap break-words leading-relaxed">
                      {item.text}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                        {formatDateDisplay(item.dateKey, item.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delete Action with inline confirm */}
                <div className="flex-shrink-0 ml-2">
                  {deleteConfirmId === item._id ? (
                    <div className="flex items-center gap-1.5 bg-[#1f2438] p-1 rounded-xl border border-red-500/30">
                      <button
                        onClick={() => handleConfirmDelete(item._id)}
                        className="px-2 py-1 rounded-lg bg-red-500 text-white text-[10px] font-semibold hover:bg-red-600 transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-2 py-1 rounded-lg bg-gray-700 text-gray-200 text-[10px] hover:bg-gray-600 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(item._id)}
                      className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Delete reflection"
                      aria-label="Delete entry"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-[#26324a]/60 bg-[#121520] flex items-center justify-between text-xs text-gray-400">
          <span>Total entries: {typeItems.length}</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
