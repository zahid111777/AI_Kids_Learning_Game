"use client";
import { motion } from "framer-motion";

export default function GeneratingAnimation() {
  const emojis = ["🤖", "🧠", "✨", "📝", "🎮"];

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
      <div className="flex gap-3">
        {emojis.map((emoji, i) => (
          <motion.span
            key={i}
            className="text-4xl"
            animate={{
              y: [0, -20, 0],
              rotate: [0, 10, -10, 0],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut",
            }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center"
      >
        <h3 className="text-xl font-bold text-gray-800 mb-2">AI is creating your game...</h3>
        <p className="text-sm text-gray-500">This may take a few seconds</p>
      </motion.div>

      <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-[#F97316] to-[#7C3AED] rounded-full"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ width: "50%" }}
        />
      </div>
    </div>
  );
}
