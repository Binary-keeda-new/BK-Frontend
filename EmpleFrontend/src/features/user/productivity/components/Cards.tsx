"use client";
import { Flame } from "lucide-react";

type CardsProps = {
  streak: number;
  progress: number;
  weeklyProgress: number;
  monthlyProgress: number;
  yearlyProgress: number;
};

export default function Cards({
  streak,
  progress,
  weeklyProgress,
  monthlyProgress,
  yearlyProgress,
}: CardsProps) {
  const stats = [
    {
      title: "TODAY'S PROGRESS",
      value: `${progress}%`,
      color: "#22c55e",
    },
    {
      title: "CURRENT STREAK",
      value: `${streak}d`,
      color: "#f59e0b",
    },
    {
      title: "WEEKLY PROGRESS",
      value: `${weeklyProgress}%`,
      color: "#3b82f6",
    },
    {
      title: "MONTHLY PROGRESS",
      value: `${monthlyProgress}%`,
      color: "#8b5cf6",
    },
    {
      title: "YEARLY PROGRESS",
      value: `${yearlyProgress}%`,
      color: "#ec4899",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 py-1 px-1 h-full items-stretch">
      {stats.map((card, index) => (
        <div
          key={index}
          style={{
            "--card-color": card.color,
          } as React.CSSProperties}
          className="
            min-w-0
            h-[108px]
            relative
            rounded-2xl
            overflow-hidden
            border
            border-[#26324a]
            bg-[#161721]
            p-3
            flex
            flex-col
            justify-between
            transition-all
            duration-300
            hover:-translate-y-1
            hover:scale-[1.02]
            hover:border-[var(--card-color)]
            hover:shadow-[0_0_12px_var(--card-color)]
          "
        >
          {/* Left Color Bar */}
          <div
            className="absolute left-0 top-0 h-full w-[4px]"
            style={{ backgroundColor: card.color }}
          />

          {/* Title */}
          <p className="text-[10px] tracking-[2px] text-gray-400 font-semibold truncate pr-1">
            {card.title}
          </p>

          {/* Value */}
          <h2
            className="text-[25px] font-bold leading-none mt-auto"
            style={{ color: card.color }}
          >
            {card.value}
          </h2>
        </div>
      ))}
    </div>
  );
}
