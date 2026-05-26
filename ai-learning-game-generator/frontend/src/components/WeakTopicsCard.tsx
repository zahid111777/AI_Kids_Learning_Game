"use client";
import { AlertTriangle } from "lucide-react";

interface WeakTopic {
  topic: string;
  accuracy: number;
  total_questions: number;
}

interface WeakTopicsCardProps {
  topics: WeakTopic[];
}

export default function WeakTopicsCard({ topics }: WeakTopicsCardProps) {
  return (
    <div className="bg-white shadow-md rounded-2xl p-5">
      <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-[#F97316]" />
        Needs Practice
      </h3>
      {topics.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-4">Great job! No weak topics 🎉</p>
      ) : (
        <div className="space-y-3">
          {topics.map((t) => (
            <div key={t.topic} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{t.topic}</span>
                  <span className="text-xs font-bold text-[#EF4444]">{Math.round(t.accuracy)}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#EF4444]"
                    style={{ width: `${t.accuracy}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-400 whitespace-nowrap">{t.total_questions} Qs</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
