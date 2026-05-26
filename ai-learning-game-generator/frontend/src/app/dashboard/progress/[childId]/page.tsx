"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import ProgressChart from "@/components/ProgressChart";
import WeakTopicsCard from "@/components/WeakTopicsCard";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProgressPage() {
  const params = useParams();
  const childId = Number(params.childId);
  const [child, setChild] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [childId]);

  const loadData = async () => {
    try {
      const [childRes, progressRes] = await Promise.all([
        api.get("/children"),
        api.get(`/progress/${childId}`),
      ]);
      const c = childRes.data.find((ch: any) => ch.id === childId);
      setChild(c);
      setProgress(progressRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-16 text-orange-500 animate-pulse text-xl">Loading progress...</div>;
  }

  if (!progress) return <div className="text-center py-16 text-gray-500">No data found</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Child Header */}
        {child && (
          <div className="flex items-center gap-4 mb-8">
            <span className="text-5xl">{child.avatar_emoji}</span>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{child.name}&apos;s Progress</h1>
              <p className="text-gray-500">Age {child.age} • ⭐ {child.total_stars} stars • 🎮 {child.total_games_played} games played</p>
            </div>
          </div>
        )}

        {progress.total_sessions === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-md">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No sessions yet</h3>
            <p className="text-gray-500">Play some games to see progress here!</p>
          </div>
        ) : (
          <>
            {/* Subject Charts */}
            {Object.keys(progress.subjects).length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-700 mb-4">Accuracy by Subject</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(progress.subjects).map(([subject, data]: [string, any]) => (
                    <div key={subject} className="bg-white rounded-2xl shadow-md p-6">
                      <h3 className="font-bold text-gray-700 capitalize mb-2">{subject}</h3>
                      <p className="text-3xl font-bold text-orange-500">{data.average_accuracy}%</p>
                      <p className="text-sm text-gray-500">{data.total_sessions} sessions</p>
                      {data.trend && data.trend.length > 1 && (
                        <ProgressChart data={data.trend} label={subject} />
                      )}
                      {data.improvement_rate !== undefined && (
                        <p className={`text-sm mt-2 ${data.improvement_rate >= 0 ? "text-green-600" : "text-red-500"}`}>
                          {data.improvement_rate >= 0 ? "📈" : "📉"} {data.improvement_rate > 0 ? "+" : ""}{data.improvement_rate}% improvement
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weak / Strong Topics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {progress.weak_topics.length > 0 && (
                <WeakTopicsCard topics={progress.weak_topics} />
              )}
              {progress.strong_topics.length > 0 && (
                <div className="bg-white rounded-2xl shadow-md p-6">
                  <h3 className="font-bold text-gray-700 mb-3">💪 Strong Topics</h3>
                  {progress.strong_topics.map((t: any, i: number) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                      <span className="text-gray-700">{t.topic}</span>
                      <span className="text-green-600 font-semibold">{t.accuracy}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Focus Areas */}
            {progress.focus_areas.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8">
                <h3 className="font-bold text-orange-700 mb-2">🎯 Focus Areas</h3>
                <p className="text-gray-600 mb-3">Topics that need more practice:</p>
                <div className="flex gap-2 flex-wrap">
                  {progress.focus_areas.map((area: string, i: number) => (
                    <span key={i} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Sessions */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-700 mb-4">Recent Sessions</h2>
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Game</th>
                      <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Score</th>
                      <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Stars</th>
                      <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {progress.recent_sessions.map((s: any) => (
                      <tr key={s.session_id} className="border-t">
                        <td className="px-4 py-3 text-gray-700">{s.game_title}</td>
                        <td className="px-4 py-3 text-center font-semibold">{s.score}/{s.total} ({s.percentage}%)</td>
                        <td className="px-4 py-3 text-center">{"⭐".repeat(s.stars)}</td>
                        <td className="px-4 py-3 text-right text-sm text-gray-500">{s.date ? new Date(s.date).toLocaleDateString() : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
