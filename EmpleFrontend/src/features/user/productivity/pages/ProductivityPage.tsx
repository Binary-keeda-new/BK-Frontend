"use client";

import { useState, useEffect, useCallback } from "react";
import { Smile, Frown } from "lucide-react";

import Cards from "../components/Cards";
import TodoList from "../components/TodoList";
import PerformanceGrid from "../components/PerformanceGrid";
import ProductivityTrend from "../components/ProductivityTrend";
import CategorySplit from "../components/CategorySplit";
import SmartInsights from "../components/SmartInsights";
import ReflectionModal, { ReflectionItem } from "../components/ReflectionModal";
import { buildApiUrl, getAuthHeaders, parseJsonResponse } from "@/shared/utils/api";

type Task = {
  id: number;
  text: string;
  done: boolean;
  category:
    | "Study"
    | "Work"
    | "Health"
    | "Finance"
    | "Personal";
  frequency: "One Time" | "Daily";
  createdAt: string;
  history: {
    [date: string]: boolean;
  };
};

export default function ProductivityPage() {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Reflection State
  const [reflections, setReflections] = useState<ReflectionItem[]>([]);
  const [activeModal, setActiveModal] = useState<"good" | "bad" | null>(null);
  const [canAddGood, setCanAddGood] = useState(true);
  const [canAddBad, setCanAddBad] = useState(true);
  const [reflectionLoading, setReflectionLoading] = useState(false);

  // Fetch reflections from API
  const fetchReflections = useCallback(async () => {
    try {
      setReflectionLoading(true);
      const res = await fetch(buildApiUrl("/api/v1/reflections"), {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const json = await parseJsonResponse<{
          success: boolean;
          data: {
            items: ReflectionItem[];
            limits: {
              todayKey: string;
              canAddGood: boolean;
              canAddBad: boolean;
            };
          };
        }>(res);

        if (json?.success && json?.data) {
          setReflections(json.data.items || []);
          if (json.data.limits) {
            setCanAddGood(!!json.data.limits.canAddGood);
            setCanAddBad(!!json.data.limits.canAddBad);
          }
        }
      }
    } catch {
      // Fallback silently if unauthenticated or network error
    } finally {
      setReflectionLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReflections();
  }, [fetchReflections]);

  const handleAddReflection = async (text: string): Promise<boolean> => {
    if (!activeModal) return false;
    try {
      const res = await fetch(buildApiUrl("/api/v1/reflections"), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          type: activeModal,
          text,
        }),
      });

      const json = await parseJsonResponse<{ success: boolean; message?: string }>(res);
      if (json?.success) {
        await fetchReflections();
        return true;
      }
      return false;
    } catch (err: any) {
      alert(err?.message || "Failed to add reflection");
      return false;
    }
  };

  const handleDeleteReflection = async (id: string): Promise<void> => {
    try {
      const res = await fetch(buildApiUrl(`/api/v1/reflections/${id}`), {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const json = await parseJsonResponse<{ success: boolean; message?: string }>(res);
      if (json?.success) {
        await fetchReflections();
      }
    } catch (err: any) {
      alert(err?.message || "Failed to delete entry");
    }
  };

  const isTaskApplicable = (
    task: Task,
    dateKey: string
  ) => {
    if (task.frequency === "One Time") {
      return dateKey === task.createdAt;
    }

    if (task.frequency === "Daily") {
      return dateKey >= task.createdAt;
    }

    return false;
  };

  const calculateStreak = () => {
    let streak = 0;
    const current = new Date();

    for (let i = 0; i < 365; i++) {
      const dateKey = current.toLocaleDateString("en-CA");

      const applicableTasks = tasks.filter(
        (task) =>
          task.text.trim() !== "" &&
          isTaskApplicable(task, dateKey)
      );

      if (applicableTasks.length === 0) {
        current.setDate(current.getDate() - 1);
        continue;
      }

      const allCompleted = applicableTasks.every(
        (task) => task.history[dateKey]
      );

      if (allCompleted) {
        streak++;
        current.setDate(current.getDate() - 1);
        continue;
      }

      const todayKey = new Date().toLocaleDateString("en-CA");
      if (dateKey === todayKey) {
        current.setDate(current.getDate() - 1);
        continue;
      }

      break;
    }

    return streak;
  };

  const todayKey = new Date().toLocaleDateString("en-CA");
  const streak = calculateStreak();

  const todayApplicableTasks = tasks.filter(
    (task) =>
      task.text.trim() !== "" &&
      isTaskApplicable(task, todayKey)
  );

  const todayCompletedTasks = todayApplicableTasks.filter(
    (task) => task.history[todayKey]
  ).length;

  const progress =
    todayApplicableTasks.length === 0
      ? 0
      : Math.round(
          (todayCompletedTasks / todayApplicableTasks.length) * 100
        );

  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);

  let weeklyCompleted = 0;
  let weeklyTotal = 0;

  tasks.forEach((task) => {
    if (task.text.trim() === "") return;

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      const dateKey = date.toLocaleDateString("en-CA");

      if (isTaskApplicable(task, dateKey)) {
        weeklyTotal++;
        if (task.history[dateKey]) {
          weeklyCompleted++;
        }
      }
    }
  });

  const weeklyProgress =
    weeklyTotal === 0
      ? 0
      : Math.round((weeklyCompleted / weeklyTotal) * 100);

  const monthStart = new Date(today);
  monthStart.setDate(today.getDate() - 29);

  let monthlyCompleted = 0;
  let monthlyTotal = 0;

  tasks.forEach((task) => {
    if (task.text.trim() === "") return;

    for (let i = 0; i < 30; i++) {
      const date = new Date(monthStart);
      date.setDate(monthStart.getDate() + i);
      const dateKey = date.toLocaleDateString("en-CA");

      if (isTaskApplicable(task, dateKey)) {
        monthlyTotal++;
        if (task.history[dateKey]) {
          monthlyCompleted++;
        }
      }
    }
  });

  const monthlyProgress =
    monthlyTotal === 0
      ? 0
      : Math.round((monthlyCompleted / monthlyTotal) * 100);

  const yearStart = new Date(today);
  yearStart.setDate(today.getDate() - 364);

  let yearlyCompleted = 0;
  let yearlyTotal = 0;

  tasks.forEach((task) => {
    if (task.text.trim() === "") return;

    for (let i = 0; i < 365; i++) {
      const date = new Date(yearStart);
      date.setDate(yearStart.getDate() + i);
      const dateKey = date.toLocaleDateString("en-CA");

      if (isTaskApplicable(task, dateKey)) {
        yearlyTotal++;
        if (task.history[dateKey]) {
          yearlyCompleted++;
        }
      }
    }
  });

  const yearlyProgress =
    yearlyTotal === 0
      ? 0
      : Math.round((yearlyCompleted / yearlyTotal) * 100);

  return (
    <div className="pt-6 px-7 w-full">
      {/* HEADER ROW: Title */}
      <div className="mb-3">
        <h1 className="font-heading text-white text-3xl font-bold ml-1">
          Productivity
        </h1>
      </div>

      {/* TOP ROW: Stats Cards + Stacked (Up & Down) Good/Bad Cards */}
      <div className="pb-3 mb-2 border-b border-[#2a3038] flex flex-col lg:flex-row lg:items-center gap-3 relative z-30">
        {/* All 5 stats cards clearly visible side-by-side */}
        <div className="flex-1 min-w-0">
          <Cards
            streak={streak}
            progress={progress}
            weeklyProgress={weeklyProgress}
            monthlyProgress={monthlyProgress}
            yearlyProgress={yearlyProgress}
          />
        </div>

        {/* Stacked (Up & Down) Good Things & Bad Things Action Cards */}
        <div className="flex flex-col gap-2 flex-shrink-0 w-full sm:w-auto lg:w-[220px]">
          {/* GOOD THINGS CARD (Top) */}
          <div
            onClick={() => setActiveModal("good")}
            className="w-full h-[50px] relative rounded-xl border border-[#26324a] bg-[#161721] px-3 py-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-[0_0_12px_rgba(34,197,94,0.25)] cursor-pointer flex items-center justify-between group"
          >
            {/* Left Color Bar */}
            <div className="absolute left-0 top-0 h-full w-[4px] bg-emerald-500 rounded-l-xl" />

            {/* Left side: Icon + Title + Active Green Indicator Dot right beside Good Things */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform flex-shrink-0">
                <Smile size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                    Good Things
                  </span>
                  {/* Green active light directly beside Good Things */}
                  {canAddGood && (
                    <span
                      title="Available to add today"
                      className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#22c55e] flex-shrink-0"
                    />
                  )}
                </div>
                <span className="text-[9px] text-gray-400 truncate">
                  {canAddGood ? "Add today's win" : "View reflections"}
                </span>
              </div>
            </div>

            {/* Right side: 'i' button with tooltip opening UPWARDS ON HOVER */}
            <div
              className="group/tooltip relative flex-shrink-0 ml-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="inline-flex h-[20px] w-[20px] cursor-help items-center justify-center rounded-full border border-[#3a445e] bg-[#1e2334] text-[11px] font-serif font-bold text-gray-300 group-hover/tooltip:text-white group-hover/tooltip:border-emerald-400 group-hover/tooltip:bg-emerald-500/20 transition-all shadow-sm"
                aria-label="Info about Good Things"
              >
                i
              </button>

              {/* Upwards Tooltip Popover - Visible automatically on hover like dashboard */}
              <div
                className="pointer-events-none absolute right-0 bottom-8 z-[999] hidden w-[230px] rounded-xl border border-emerald-500/40 bg-[rgba(13,16,26,0.98)] p-3 text-left shadow-[0_15px_40px_rgba(0,0,0,0.85)] backdrop-blur-md group-hover/tooltip:block animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="mb-1 font-bold text-emerald-400 text-xs">
                  Daily Wins
                </div>
                <div className="text-[11px] text-gray-100 font-medium leading-relaxed">
                  Good thing you want to remember
                </div>
              </div>
            </div>
          </div>

          {/* BAD THINGS CARD (Bottom) */}
          <div
            onClick={() => setActiveModal("bad")}
            className="w-full h-[50px] relative rounded-xl border border-[#26324a] bg-[#161721] px-3 py-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-500 hover:shadow-[0_0_12px_rgba(239,68,68,0.25)] cursor-pointer flex items-center justify-between group"
          >
            {/* Left Color Bar */}
            <div className="absolute left-0 top-0 h-full w-[4px] bg-rose-500 rounded-l-xl" />

            {/* Left side: Icon + Title + Active Red Indicator Dot right beside Bad Things */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform flex-shrink-0">
                <Frown size={16} />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white group-hover:text-rose-400 transition-colors truncate">
                    Bad Things
                  </span>
                  {/* Red active light directly beside Bad Things */}
                  {canAddBad && (
                    <span
                      title="Available to add today"
                      className="w-2 h-2 rounded-full bg-rose-400 shadow-[0_0_6px_#ef4444] flex-shrink-0"
                    />
                  )}
                </div>
                <span className="text-[9px] text-gray-400 truncate">
                  {canAddBad ? "Add setback" : "View reflections"}
                </span>
              </div>
            </div>

            {/* Right side: 'i' button with tooltip opening DOWNWARDS ON HOVER */}
            <div
              className="group/tooltip relative flex-shrink-0 ml-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="inline-flex h-[20px] w-[20px] cursor-help items-center justify-center rounded-full border border-[#3a445e] bg-[#1e2334] text-[11px] font-serif font-bold text-gray-300 group-hover/tooltip:text-white group-hover/tooltip:border-rose-400 group-hover/tooltip:bg-rose-500/20 transition-all shadow-sm"
                aria-label="Info about Bad Things"
              >
                i
              </button>

              {/* Downwards Tooltip Popover - Visible automatically on hover like dashboard */}
              <div
                className="pointer-events-none absolute right-0 top-8 z-[999] hidden w-[230px] rounded-xl border border-rose-500/40 bg-[rgba(13,16,26,0.98)] p-3 text-left shadow-[0_15px_40px_rgba(0,0,0,0.85)] backdrop-blur-md group-hover/tooltip:block animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="mb-1 font-bold text-rose-400 text-xs">
                  Daily Setbacks
                </div>
                <div className="text-[11px] text-gray-100 font-medium leading-relaxed">
                  bad things you want to forget
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-stretch w-full py-2 mb-8">
        {/* LEFT SIDEBAR */}
        <div className="w-[260px] flex-shrink-0 self-stretch bg-[#161721] rounded-[30px] overflow-hidden mt-1">
          <TodoList tasks={tasks} setTasks={setTasks} />
        </div>

        {/* RIGHT CONTENT */}
        <div className="flex-1 min-w-0 flex flex-col gap-3 pl-3 pt-1">
          <PerformanceGrid tasks={tasks} setTasks={setTasks} />

          <ProductivityTrend tasks={tasks} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            <CategorySplit tasks={tasks} />
            <SmartInsights
              todayProgress={progress}
              weeklyProgress={weeklyProgress}
              monthlyProgress={monthlyProgress}
              streak={streak}
            />
          </div>
        </div>
      </div>

      {/* MODAL POPUP FOR GOOD THINGS / BAD THINGS */}
      {activeModal && (
        <ReflectionModal
          isOpen={!!activeModal}
          onClose={() => setActiveModal(null)}
          type={activeModal}
          items={reflections}
          canAddToday={activeModal === "good" ? canAddGood : canAddBad}
          onAdd={handleAddReflection}
          onDelete={handleDeleteReflection}
          loading={reflectionLoading}
        />
      )}
    </div>
  );
}
