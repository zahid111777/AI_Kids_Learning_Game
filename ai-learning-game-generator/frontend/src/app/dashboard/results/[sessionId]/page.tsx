"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import api from "@/lib/api";
import StarReward from "@/components/StarReward";
import BadgeDisplay from "@/components/BadgeDisplay";
import GameResultsCard from "@/components/GameResultsCard";
import { playFanfare } from "@/lib/sounds";
import Link from "next/link";

export default function ResultsPage() {
  const params = useParams();
  const sessionId = Number(params.sessionId);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [sessionId]);

  const loadResults = async () => {
    try {
      const res = await api.get(`/play/sessions/${sessionId}`);
      setSession(res.data);
      playFanfare();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-xl text-orange-500 animate-pulse">Loading results...</div>
      </div>
    );
  }

  if (!session) return <div className="text-center py-16 text-gray-500">Session not found</div>;

  const answers = JSON.parse(session.answers || "[]");
  const badges = [];
  if (session.percentage === 100) badges.push({ name: "Perfect Score", emoji: "🏆" });
  if (session.streak_max >= 5) badges.push({ name: "Streak Master", emoji: "🔥" });
  if (session.time_total_seconds < session.total_questions * 10) badges.push({ name: "Speed Demon", emoji: "⚡" });
  if (session.percentage >= 80) badges.push({ name: "Star Student", emoji: "🌟" });

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Game Complete! 🎉</h1>
          <StarReward stars={session.stars_earned} />
        </div>

        <GameResultsCard
          score={session.score}
          total={session.total_questions}
          percentage={session.percentage}
          streakMax={session.streak_max}
          timeTotal={session.time_total_seconds}
        />

        {badges.length > 0 && (
          <div className="mt-6">
            <BadgeDisplay badges={badges} />
          </div>
        )}

        {/* Question Review */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Question Review</h2>
          <div className="space-y-3">
            {answers.map((ans: any, i: number) => (
              <div
                key={i}
                className={`p-4 rounded-2xl border-2 ${
                  ans.is_correct ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{ans.is_correct ? "✅" : "❌"}</span>
                  <span className="font-semibold text-gray-700">Q{i + 1}</span>
                </div>
                <div className="text-sm text-gray-600">
                  Your answer: <span className="font-medium">{ans.user_answer}</span>
                  {!ans.is_correct && (
                    <span className="ml-2 text-green-600">(Correct: shown during game)</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions */}
        {session.percentage === 100 && (
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center">
            <p className="text-lg font-semibold text-yellow-700">🏆 Perfect Score! Try a harder version?</p>
          </div>
        )}
        {session.percentage < 20 && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
            <p className="text-lg font-semibold text-blue-700">💪 Try an easier version for more practice!</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4 justify-center mt-8 mb-8">
          <Link
            href={`/dashboard/play/${session.game_id}`}
            className="px-6 py-3 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition"
          >
            Play Again 🔄
          </Link>
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-white text-gray-700 font-bold rounded-2xl border-2 border-gray-200 hover:border-gray-300 transition"
          >
            Back to Dashboard
          </Link>
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL}/export/${session.game_id}/worksheet`}
            target="_blank"
            className="px-6 py-3 bg-violet-500 text-white font-bold rounded-2xl hover:bg-violet-600 transition"
          >
            Print Worksheet 📄
          </a>
        </div>
      </motion.div>
    </div>
  );
}
