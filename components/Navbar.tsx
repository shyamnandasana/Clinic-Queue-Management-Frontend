"use client";

import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
      <div className="font-bold text-lg">Clinic Management System</div>
      <div className="flex items-center gap-4">
        <span className="text-gray-600 text-sm">{user?.name} ({user?.role})</span>
        <button 
          onClick={logout}
          className="text-red-600 text-sm hover:underline"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
