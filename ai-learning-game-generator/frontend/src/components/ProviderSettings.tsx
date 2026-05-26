"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Save, Loader2, Eye, EyeOff } from "lucide-react";
import api from "@/lib/api";

interface ProviderSettingsProps {
  currentProvider?: string;
  onSaved?: () => void;
}

const providers = [
  { key: "groq_api_key", label: "Groq", provider: "groq" },
  { key: "openrouter_api_key", label: "OpenRouter", provider: "openrouter" },
  { key: "openai_api_key", label: "OpenAI", provider: "openai" },
  { key: "gemini_api_key", label: "Gemini", provider: "gemini" },
];

export default function ProviderSettings({ currentProvider, onSaved }: ProviderSettingsProps) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [preferred, setPreferred] = useState(currentProvider ?? "");
  const [saving, setSaving] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const payload: Record<string, string | undefined> = {};
      for (const p of providers) {
        if (keys[p.key]) {
          payload[p.key] = keys[p.key];
        }
      }
      if (preferred) payload.preferred_provider = preferred;

      await api.put("/settings/providers", payload);
      setMessage("Settings saved successfully!");
      setKeys({});
      onSaved?.();
    } catch {
      setMessage("Failed to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggleShow = (key: string) => {
    setShowKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSave}
      className="bg-white shadow-md rounded-2xl p-6 space-y-5"
    >
      <h3 className="text-lg font-bold text-gray-800">🔑 LLM Provider Settings</h3>

      {providers.map((p) => (
        <div key={p.key}>
          <label className="block text-sm font-semibold text-gray-700 mb-1">{p.label} API Key</label>
          <div className="relative">
            <input
              type={showKeys[p.key] ? "text" : "password"}
              value={keys[p.key] ?? ""}
              onChange={(e) => setKeys((prev) => ({ ...prev, [p.key]: e.target.value }))}
              placeholder="Enter API key (leave blank to keep current)"
              className="w-full px-4 py-3 pr-12 rounded-2xl border-2 border-gray-200 focus:border-[#7C3AED] focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => toggleShow(p.key)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showKeys[p.key] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
      ))}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Preferred Provider</label>
        <select
          value={preferred}
          onChange={(e) => setPreferred(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-[#7C3AED] focus:outline-none transition-colors bg-white"
        >
          <option value="">-- Auto --</option>
          {providers.map((p) => (
            <option key={p.provider} value={p.provider}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {message && (
        <p className={`text-sm font-medium ${message.includes("success") ? "text-[#22C55E]" : "text-[#EF4444]"}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full py-3 rounded-2xl bg-[#7C3AED] text-white font-bold shadow-md hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </motion.form>
  );
}
