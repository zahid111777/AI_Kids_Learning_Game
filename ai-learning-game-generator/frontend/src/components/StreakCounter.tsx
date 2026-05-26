"use client";
import { motion, AnimatePresence } from "framer-motion";

interface StreakCounterProps {
  streak: number;
}

export default function StreakCounter({ streak }: StreakCounterProps) {
  if (streak < 2) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={streak}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 12 }}
        className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-100 text-[#F97316]"
      >
        <span className="text-lg">🔥</span>
        <span className="font-bold text-sm">{streak} streak!</span>
      </motion.div>
    </AnimatePresence>
  );
}
