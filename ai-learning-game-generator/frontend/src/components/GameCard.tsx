"use client";
import { motion } from "framer-motion";
import { Play, Trash2, Clock, HelpCircle } from "lucide-react";
import Link from "next/link";

interface GameCardProps {
  game: {
    id: number;
    title: string;
    subject: string;
    topic: string;
    difficulty: string;
    question_count: number;
    time_limit_per_question: number | null;
    play_count: number;
    created_at: string;
  };
  onDelete?: (id: number) => void;
}

const subjectEmojis: Record<string, string> = {
  Math: "🔢",
  English: "📖",
  Science: "🔬",
  "Islamic Studies": "🕌",
  "General Knowledge": "🌍",
  Urdu: "✍️",
};

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  hard: "bg-red-100 text-red-700",
};

export default function GameCard({ game, onDelete }: GameCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white shadow-md rounded-2xl p-5 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{subjectEmojis[game.subject] ?? "📚"}</span>
          <h3 className="font-bold text-gray-800 line-clamp-1">{game.title}</h3>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${difficultyColors[game.difficulty] ?? ""}`}>
          {game.difficulty}
        </span>
      </div>

      <p className="text-sm text-gray-500">{game.topic}</p>

      <div className="flex items-center gap-4 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" /> {game.question_count} Qs
        </span>
        {game.time_limit_per_question && (
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {game.time_limit_per_question}s
          </span>
        )}
        <span>▶ {game.play_count} plays</span>
      </div>

      <div className="flex items-center gap-2 mt-auto pt-2">
        <Link
          href={`/dashboard/play/${game.id}`}
          className="flex-1 flex items-center justify-center gap-1 py-2 rounded-2xl bg-[#F97316] text-white font-semibold text-sm hover:bg-orange-600 transition-colors"
        >
          <Play className="w-4 h-4" /> Play
        </Link>
        {onDelete && (
          <button
            onClick={() => onDelete(game.id)}
            className="p-2 rounded-2xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
