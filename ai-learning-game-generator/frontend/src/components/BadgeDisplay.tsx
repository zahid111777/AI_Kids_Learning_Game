"use client";
import { motion } from "framer-motion";

interface Badge {
  id: string;
  label: string;
  emoji: string;
  earned: boolean;
}

interface BadgeDisplayProps {
  badges: Badge[];
}

export default function BadgeDisplay({ badges }: BadgeDisplayProps) {
  if (!badges.length) return null;

  return (
    <div className="bg-white shadow-md rounded-2xl p-5">
      <h3 className="text-lg font-bold text-gray-800 mb-3">🏆 Badges</h3>
      <div className="flex flex-wrap gap-3">
        {badges.map((badge, idx) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`flex flex-col items-center gap-1 px-4 py-3 rounded-2xl border-2 min-w-[80px] ${
              badge.earned
                ? "border-[#F97316] bg-orange-50"
                : "border-gray-200 bg-gray-50 opacity-40"
            }`}
          >
            <span className="text-3xl">{badge.emoji}</span>
            <span className="text-xs font-semibold text-gray-700 text-center">{badge.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
