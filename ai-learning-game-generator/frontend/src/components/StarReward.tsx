"use client";
import { motion } from "framer-motion";

interface StarRewardProps {
  stars: number; // 1-3
}

export default function StarReward({ stars }: StarRewardProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      {[1, 2, 3].map((i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0, rotate: -180 }}
          animate={
            i <= stars
              ? { opacity: 1, scale: 1, rotate: 0 }
              : { opacity: 0.2, scale: 0.8, rotate: 0 }
          }
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 12,
            delay: i * 0.2,
          }}
          className="text-5xl"
        >
          ⭐
        </motion.span>
      ))}
    </div>
  );
}
