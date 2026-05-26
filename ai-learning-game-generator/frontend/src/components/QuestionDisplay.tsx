"use client";
import { motion } from "framer-motion";

interface QuestionDisplayProps {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  hint?: string | null;
}

export default function QuestionDisplay({
  questionNumber,
  totalQuestions,
  questionText,
  hint,
}: QuestionDisplayProps) {
  return (
    <motion.div
      key={questionNumber}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="bg-white shadow-md rounded-2xl p-6 text-center"
    >
      <span className="inline-block px-3 py-1 mb-3 rounded-full bg-[#7C3AED] text-white text-xs font-bold">
        Question {questionNumber} / {totalQuestions}
      </span>
      <p className="text-2xl md:text-3xl font-bold text-gray-800 leading-snug">
        {questionText}
      </p>
      {hint && (
        <p className="mt-3 text-sm text-gray-400 italic">💡 Hint: {hint}</p>
      )}
    </motion.div>
  );
}
