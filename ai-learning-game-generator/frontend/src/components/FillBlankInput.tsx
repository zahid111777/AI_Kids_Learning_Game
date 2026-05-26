"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface FillBlankInputProps {
  selectedAnswer: string | null;
  correctAnswer: string | null;
  disabled: boolean;
  onSubmit: (answer: string) => void;
}

export default function FillBlankInput({
  selectedAnswer,
  correctAnswer,
  disabled,
  onSubmit,
}: FillBlankInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !disabled) {
      onSubmit(value.trim());
    }
  };

  const showResult = correctAnswer !== null;

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <motion.input
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        type="text"
        value={showResult ? (selectedAnswer ?? "") : value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        placeholder="Type your answer..."
        className={cn(
          "flex-1 px-5 py-4 rounded-2xl border-2 text-lg font-medium focus:outline-none transition-all disabled:cursor-not-allowed",
          showResult && correctAnswer?.toLowerCase() === selectedAnswer?.toLowerCase()
            ? "border-[#22C55E] bg-green-50 text-green-700"
            : showResult
            ? "border-[#EF4444] bg-red-50 text-red-700"
            : "border-gray-200 focus:border-[#7C3AED]"
        )}
      />
      {!showResult && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={disabled || !value.trim()}
          className="px-6 py-4 rounded-2xl bg-[#7C3AED] text-white font-bold shadow-md hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Send className="w-5 h-5" />
        </motion.button>
      )}
      {showResult && selectedAnswer?.toLowerCase() !== correctAnswer?.toLowerCase() && (
        <div className="flex items-center text-sm text-green-600 font-semibold">
          Correct: {correctAnswer}
        </div>
      )}
    </form>
  );
}
