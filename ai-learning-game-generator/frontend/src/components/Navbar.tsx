"use client";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, Gamepad2 } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Gamepad2 className="w-8 h-8 text-[#F97316]" />
        <span className="text-xl font-bold bg-gradient-to-r from-[#F97316] to-[#7C3AED] bg-clip-text text-transparent">
          AI Kids Learning
        </span>
      </div>

      {user && (
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-gray-800">{user.full_name}</span>
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
