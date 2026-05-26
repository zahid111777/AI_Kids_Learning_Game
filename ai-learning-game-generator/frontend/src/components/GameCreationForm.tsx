"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { useGame } from "@/hooks/useGame";
import { cn } from "@/lib/utils";

const subjects = [
  { value: "Math", emoji: "🔢" },
  { value: "English", emoji: "📖" },
  { value: "Science", emoji: "🔬" },
  { value: "Islamic Studies", emoji: "🕌" },
  { value: "General Knowledge", emoji: "🌍" },
  { value: "Urdu", emoji: "✍️" },
];

const questionCounts = [5, 10, 15, 20];
const difficulties = ["easy", "medium", "hard"];
const questionTypes = [
  { value: "multiple_choice", label: "Multiple Choice" },
  { value: "true_false", label: "True / False" },
  { value: "fill_in_blank", label: "Fill in the Blank" },
];
const timerOptions = [
  { value: null, label: "Off" },
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 45, label: "45s" },
];

interface Child {
  id: number;
  name: string;
  age: number;
  avatar_emoji: string;
  age_group: string;
}

export default function GameCreationForm() {
  const router = useRouter();
  const { generateGame } = useGame();
  const [children, setChildren] = useState<Child[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["multiple_choice"]);
  const [timer, setTimer] = useState<number | null>(null);
  const [childId, setChildId] = useState<number | "">("");

  useEffect(() => {
    api.get("/children").then((res) => setChildren(res.data)).catch(() => {});
  }, []);

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || selectedTypes.length === 0) return;
    setSubmitting(true);

    try {
      const selectedChild = children.find((c) => c.id === childId);
      const game = await generateGame({
        subject,
        topic: topic || subject,
        age_group: selectedChild?.age_group || "middle",
        difficulty,
        question_count: questionCount,
        question_types: selectedTypes,
        time_limit_per_question: timer,
        child_id: childId || undefined,
      });
      router.push(`/dashboard/games/${game.id}`);
    } catch {
      alert("Failed to generate game. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-white shadow-md rounded-2xl p-6 max-w-2xl mx-auto space-y-6"
    >
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-[#F97316]" />
        Create a New Game
      </h2>

      {/* Subject */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
        <div className="grid grid-cols-3 gap-2">
          {subjects.map((s) => (
            <button
              type="button"
              key={s.value}
              onClick={() => setSubject(s.value)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 rounded-2xl border-2 text-sm font-medium transition-all",
                subject === s.value
                  ? "border-[#F97316] bg-orange-50 text-[#F97316]"
                  : "border-gray-200 hover:border-orange-300"
              )}
            >
              <span className="text-xl">{s.emoji}</span>
              {s.value}
            </button>
          ))}
        </div>
      </div>

      {/* Topic */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Topic (optional)</label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Fractions, Solar System, Animals"
          className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-[#F97316] focus:outline-none transition-colors"
        />
      </div>

      {/* Question Count */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Questions</label>
        <div className="flex gap-2">
          {questionCounts.map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setQuestionCount(n)}
              className={cn(
                "flex-1 py-3 rounded-2xl border-2 font-bold text-lg transition-all",
                questionCount === n
                  ? "border-[#7C3AED] bg-violet-50 text-[#7C3AED]"
                  : "border-gray-200 hover:border-violet-300"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty</label>
        <div className="flex gap-2">
          {difficulties.map((d) => (
            <button
              type="button"
              key={d}
              onClick={() => setDifficulty(d)}
              className={cn(
                "flex-1 py-3 rounded-2xl border-2 font-medium capitalize transition-all",
                difficulty === d
                  ? "border-[#F97316] bg-orange-50 text-[#F97316]"
                  : "border-gray-200 hover:border-orange-300"
              )}
            >
              {d === "easy" ? "😊 Easy" : d === "medium" ? "🤔 Medium" : "🧠 Hard"}
            </button>
          ))}
        </div>
      </div>

      {/* Question Types */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Question Types</label>
        <div className="flex flex-wrap gap-2">
          {questionTypes.map((qt) => (
            <button
              type="button"
              key={qt.value}
              onClick={() => toggleType(qt.value)}
              className={cn(
                "px-4 py-2 rounded-2xl border-2 text-sm font-medium transition-all",
                selectedTypes.includes(qt.value)
                  ? "border-[#7C3AED] bg-violet-50 text-[#7C3AED]"
                  : "border-gray-200 hover:border-violet-300"
              )}
            >
              {selectedTypes.includes(qt.value) ? "✅ " : ""}
              {qt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timer */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Timer per Question</label>
        <div className="flex gap-2">
          {timerOptions.map((t) => (
            <button
              type="button"
              key={String(t.value)}
              onClick={() => setTimer(t.value)}
              className={cn(
                "flex-1 py-3 rounded-2xl border-2 font-medium transition-all",
                timer === t.value
                  ? "border-[#F97316] bg-orange-50 text-[#F97316]"
                  : "border-gray-200 hover:border-orange-300"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Child Selector */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Child</label>
        <select
          value={childId}
          onChange={(e) => setChildId(e.target.value ? Number(e.target.value) : "")}
          className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-[#F97316] focus:outline-none transition-colors bg-white"
        >
          <option value="">-- Select a child --</option>
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.avatar_emoji} {c.name} (Age {c.age})
            </option>
          ))}
        </select>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting || !subject || selectedTypes.length === 0}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#7C3AED] text-white font-bold text-lg shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating with AI...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Game
          </>
        )}
      </button>
    </motion.form>
  );
}
