"use client";
import { motion } from "framer-motion";
import StarReward from "./StarReward";
import { format } from "date-fns";

interface GameResultsCardProps {
  result: {
    score: number;
    total_questions: number;
    percentage: number;
    stars_earned: number;
    streak_max: number;
    time_total_seconds: number;
    started_at: string;
    ended_at: string | null;
  };
  gameTitle?: string;
}

export default function GameResultsCard({ result, gameTitle }: GameResultsCardProps) {
  const minutes = Math.floor(result.time_total_seconds / 60);
  const seconds = result.time_total_seconds % 60;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      className="bg-white shadow-md rounded-2xl p-8 max-w-md mx-auto text-center space-y-5"
    >
      <h2 className="text-2xl font-bold text-gray-800">
        {result.percentage >= 80 ? "🎉 Amazing!" : result.percentage >= 50 ? "👏 Good Job!" : "💪 Keep Trying!"}
      </h2>

      {gameTitle && <p className="text-gray-500 text-sm">{gameTitle}</p>}

      <StarReward stars={result.stars_earned} />

      <div className="grid grid-cols-2 gap-4 text-left">
        <Stat label="Score" value={`${result.score} pts`} />
        <Stat label="Accuracy" value={`${Math.round(result.percentage)}%`} />
        <Stat label="Best Streak" value={`🔥 ${result.streak_max}`} />
        <Stat label="Time" value={`${minutes}m ${seconds}s`} />
        <Stat label="Questions" value={`${result.total_questions}`} />
        <Stat
          label="Played"
          value={result.started_at ? format(new Date(result.started_at), "MMM d, yyyy") : "-"}
        />
      </div>

      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${result.percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full ${
            result.percentage >= 80
              ? "bg-[#22C55E]"
              : result.percentage >= 50
              ? "bg-[#F97316]"
              : "bg-[#EF4444]"
          }`}
        />
      </div>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
    </div>
  );
}
