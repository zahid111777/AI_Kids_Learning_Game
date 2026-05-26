"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useGame } from "@/hooks/useGame";
import api from "@/lib/api";
import GameCard from "@/components/GameCard";
import Link from "next/link";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { user } = useAuth();
  const { games, fetchGames, loading } = useGame();
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);
  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState("");
  const [childAge, setChildAge] = useState(8);
  const [childEmoji, setChildEmoji] = useState("😊");

  useEffect(() => {
    fetchGames();
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    const res = await api.get("/children");
    setChildren(res.data);
    if (res.data.length > 0 && !selectedChild) {
      setSelectedChild(res.data[0].id);
    }
  };

  const addChild = async () => {
    if (!childName) return;
    await api.post("/children", { name: childName, age: childAge, avatar_emoji: childEmoji });
    setChildName("");
    setShowAddChild(false);
    fetchChildren();
  };

  const emojis = ["😊", "🦁", "🐱", "🦊", "🐸", "🦄", "🐻", "🐰"];

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user?.full_name}! 👋
        </h1>
        <p className="text-gray-500 mb-8">Manage your games and track progress</p>

        {/* Children Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-700">Children</h2>
            <button
              onClick={() => setShowAddChild(!showAddChild)}
              className="px-4 py-2 bg-violet-500 text-white rounded-xl font-semibold hover:bg-violet-600 transition text-sm"
            >
              + Add Child
            </button>
          </div>

          {showAddChild && (
            <div className="bg-white rounded-2xl shadow-md p-6 mb-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-orange-400 outline-none"
                    placeholder="Child's name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age (5-14)</label>
                  <input
                    type="number"
                    min={5}
                    max={14}
                    value={childAge}
                    onChange={(e) => setChildAge(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-orange-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Avatar</label>
                  <div className="flex gap-1 flex-wrap">
                    {emojis.map((e) => (
                      <button
                        key={e}
                        onClick={() => setChildEmoji(e)}
                        className={`text-2xl p-1 rounded-lg ${childEmoji === e ? "bg-orange-100 ring-2 ring-orange-400" : ""}`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={addChild} className="px-4 py-2 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600">
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-3 flex-wrap">
            {children.map((child) => (
              <button
                key={child.id}
                onClick={() => setSelectedChild(child.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl shadow-sm transition ${
                  selectedChild === child.id
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white text-gray-700 hover:shadow-md"
                }`}
              >
                <span className="text-2xl">{child.avatar_emoji}</span>
                <div className="text-left">
                  <div className="font-semibold">{child.name}</div>
                  <div className="text-xs opacity-75">Age {child.age} • ⭐ {child.total_stars}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Games Section */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-700">Your Games</h2>
          <Link
            href="/dashboard/create"
            className="px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition shadow-md"
          >
            + Create New Game 🎮
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading games...</div>
        ) : games.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-md">
            <div className="text-6xl mb-4">🎮</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No games yet!</h3>
            <p className="text-gray-500 mb-4">Create your first AI-powered learning game</p>
            <Link href="/dashboard/create" className="px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition">
              Create Game
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {games.map((game) => (
              <GameCard key={game.id} game={game} childId={selectedChild} onDelete={() => fetchGames()} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
