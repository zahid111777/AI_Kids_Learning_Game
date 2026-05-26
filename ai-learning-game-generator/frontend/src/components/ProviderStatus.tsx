"use client";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface Provider {
  provider: string;
  configured: boolean;
  model: string;
  status: string;
}

interface ProviderStatusProps {
  providers: Provider[];
}

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string }> = {
  active: { icon: CheckCircle, color: "text-[#22C55E]", bg: "bg-green-50 border-green-200" },
  inactive: { icon: AlertCircle, color: "text-gray-400", bg: "bg-gray-50 border-gray-200" },
  error: { icon: XCircle, color: "text-[#EF4444]", bg: "bg-red-50 border-red-200" },
};

export default function ProviderStatus({ providers }: ProviderStatusProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {providers.map((p, idx) => {
        const config = statusConfig[p.status] ?? statusConfig.inactive;
        const Icon = config.icon;
        return (
          <motion.div
            key={p.provider}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`rounded-2xl border-2 p-4 ${config.bg}`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-gray-800 capitalize">{p.provider}</h4>
              <Icon className={`w-5 h-5 ${config.color}`} />
            </div>
            <p className="text-xs text-gray-500">Model: {p.model || "N/A"}</p>
            <p className="text-xs text-gray-500 mt-1">
              {p.configured ? "✅ API Key configured" : "❌ Not configured"}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
