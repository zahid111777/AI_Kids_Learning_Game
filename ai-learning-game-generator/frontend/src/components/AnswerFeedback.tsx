"use client";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle } from "lucide-react";

interface AnswerFeedbackProps {
  isCorrect: boolean | null;
  explanation?: string;
}

export default function AnswerFeedback({ isCorrect, explanation }: AnswerFeedbackProps) {
  return (
    <AnimatePresence>
      {isCorrect !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          className={`rounded-2xl p-4 flex items-start gap-3 shadow-md ${
            isCorrect ? "bg-green-50 border-2 border-[#22C55E]" : "bg-red-50 border-2 border-[#EF4444]"
          }`}
        >
          <motion.div
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.1 }}
          >
            {isCorrect ? (
              <CheckCircle className="w-8 h-8 text-[#22C55E] flex-shrink-0" />
            ) : (
              <motion.div
                animate={{ x: [0, -8, 8, -6, 6, -3, 3, 0] }}
                transition={{ duration: 0.5 }}
              >
                <XCircle className="w-8 h-8 text-[#EF4444] flex-shrink-0" />
              </motion.div>
            )}
          </motion.div>
          <div>
            <p className={`font-bold text-lg ${isCorrect ? "text-green-700" : "text-red-700"}`}>
              {isCorrect ? "🎉 Correct!" : "😢 Not quite!"}
            </p>
            {explanation && (
              <p className="text-sm text-gray-600 mt-1">{explanation}</p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
