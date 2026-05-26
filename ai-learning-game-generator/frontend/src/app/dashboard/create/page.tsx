"use client";
import GameCreationForm from "@/components/GameCreationForm";

export default function CreateGamePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Create a New Game 🎮</h1>
      <p className="text-gray-500 mb-8">AI will generate engaging questions tailored to your child</p>
      <GameCreationForm />
    </div>
  );
}
