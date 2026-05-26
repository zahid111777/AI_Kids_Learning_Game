"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const optionColors = [
  "bg-red-500 hover:bg-red-600",
  "bg-blue-500 hover:bg-blue-600",
  "bg-yellow-500 hover:bg-yellow-600",
  "bg-green-500 hover:bg-green-600",
];

const optionLabels = ["A", "B", "C", "D"];

interface MultipleChoiceOptionsProps {
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string | null;
  disabled: boolean;
  onSelect: (answer: string) => void;
}

export default function MultipleChoiceOptions({
  options,
  selectedAnswer,
  correctAnswer,
  disabled,
  onSelect,
}: MultipleChoiceOptionsProps) {
  const getOptionStyle = (option: string, idx: number) => {
    if (correctAnswer !== null) {
      if (option === correctAnswer) return "bg-[#22C55E] text-white ring-4 ring-green-300";
      if (option === selectedAnswer && option !== correctAnswer)
        return "bg-[#EF4444] text-white ring-4 ring-red-300";
      return "bg-gray-200 text-gray-500";
    }
    if (option === selectedAnswer) return "bg-[#7C3AED] text-white ring-4 ring-violet-300";
    return `${optionColors[idx]} text-white`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {options.map((option, idx) => (
        <motion.button
          key={idx}
          whileHover={disabled ? {} : { scale: 1.03 }}
          whileTap={disabled ? {} : { scale: 0.97 }}
          disabled={disabled}
          onClick={() => onSelect(option)}
          className={cn(
            "flex items-center gap-3 px-5 py-4 rounded-2xl font-bold text-lg transition-all shadow-md disabled:cursor-not-allowed",
            getOptionStyle(option, idx)
          )}
        >
          <span className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 text-xl font-black">
            {optionLabels[idx]}
          </span>
          <span className="flex-1 text-left">{option}</span>
        </motion.button>
      ))}
    </div>
  );
}
