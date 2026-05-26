"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface TimerBarProps {
  duration: number; // seconds
  onExpire: () => void;
  paused?: boolean;
  resetKey?: number;
}

export default function TimerBar({ duration, onExpire, paused = false, resetKey = 0 }: TimerBarProps) {
  const [remaining, setRemaining] = useState(duration);

  useEffect(() => {
    setRemaining(duration);
  }, [duration, resetKey]);

  useEffect(() => {
    if (paused || remaining <= 0) return;
    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [paused, remaining <= 0, onExpire, resetKey]);

  const percentage = (remaining / duration) * 100;
  const isLow = remaining <= 5;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-gray-500">⏱ Time</span>
        <motion.span
          animate={isLow ? { scale: [1, 1.2, 1] } : {}}
          transition={{ repeat: Infinity, duration: 0.5 }}
          className={`text-sm font-bold ${isLow ? "text-[#EF4444]" : "text-gray-700"}`}
        >
          {remaining}s
        </motion.span>
      </div>
      <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            isLow ? "bg-[#EF4444]" : percentage > 50 ? "bg-[#22C55E]" : "bg-[#F97316]"
          }`}
          initial={{ width: "100%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </div>
  );
}
