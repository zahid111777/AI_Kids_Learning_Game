"use client";
import { Trophy } from "lucide-react";

interface ScoreBarProps {
  score: number;
  totalQuestions: number;
  currentQuestion: number;
}

export default function ScoreBar({ score, totalQuestions, currentQuestion }: ScoreBarProps) {
  const maxPossible = currentQuestion * 10;
  const percentage = maxPossible > 0 ? (score / (totalQuestions * 10)) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      <Trophy className="w-5 h-5 text-[#F97316]" />
      <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#F97316] to-[#7C3AED] rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-sm font-bold text-gray-700 min-w-[3rem] text-right">{score} pts</span>
    </div>
  );
}
