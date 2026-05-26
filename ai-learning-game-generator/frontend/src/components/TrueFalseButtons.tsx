"use client";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrueFalseButtonsProps {
  selectedAnswer: string | null;
  correctAnswer: string | null;
  disabled: boolean;
  onSelect: (answer: string) => void;
}

export default function TrueFalseButtons({
  selectedAnswer,
  correctAnswer,
  disabled,
  onSelect,
}: TrueFalseButtonsProps) {
  const getStyle = (value: string) => {
    if (correctAnswer !== null) {
      if (value.toLowerCase() === correctAnswer.toLowerCase())
        return "bg-[#22C55E] text-white ring-4 ring-green-300";
      if (value === selectedAnswer && value.toLowerCase() !== correctAnswer.toLowerCase())
        return "bg-[#EF4444] text-white ring-4 ring-red-300";
      return "bg-gray-200 text-gray-400";
    }
    if (value === selectedAnswer) return "bg-[#7C3AED] text-white ring-4 ring-violet-300";
    return value === "True"
      ? "bg-[#22C55E] hover:bg-green-600 text-white"
      : "bg-[#EF4444] hover:bg-red-600 text-white";
  };

  return (
    <div className="flex gap-4">
      {["True", "False"].map((val) => (
        <motion.button
          key={val}
          whileHover={disabled ? {} : { scale: 1.05 }}
          whileTap={disabled ? {} : { scale: 0.95 }}
          disabled={disabled}
          onClick={() => onSelect(val)}
          className={cn(
            "flex-1 flex items-center justify-center gap-3 py-6 rounded-2xl font-bold text-2xl shadow-md transition-all disabled:cursor-not-allowed",
            getStyle(val)
          )}
        >
          {val === "True" ? <Check className="w-8 h-8" /> : <X className="w-8 h-8" />}
          {val}
        </motion.button>
      ))}
    </div>
  );
}
