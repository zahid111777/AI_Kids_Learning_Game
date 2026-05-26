"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProviderStatus from "@/components/ProviderStatus";
import ProviderSettings from "@/components/ProviderSettings";

export default function SettingsPage() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      const res = await api.get("/settings/providers");
      setProviders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings ⚙️</h1>
      <p className="text-gray-500 mb-8">Manage your LLM providers and API keys</p>

      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Provider Status</h2>
        {loading ? (
          <div className="text-gray-400">Loading...</div>
        ) : (
          <ProviderStatus providers={providers} />
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-700 mb-4">Update API Keys</h2>
        <ProviderSettings onUpdate={loadProviders} />
      </div>
    </div>
  );
}
