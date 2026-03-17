"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const menuItems = {
  admin: [
    { name: "Dashboard", href: "/admin" },
    { name: "Users", href: "/admin/users" },
  ],
  doctor: [
    { name: "Today's Queue", href: "/doctor" },
  ],
  receptionist: [
    { name: "Daily Queue", href: "/receptionist" },
  ],
  patient: [
    { name: "My Appointments", href: "/patient" },
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const currentMenu = menuItems[user.role as keyof typeof menuItems] || [];

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col gap-4">
      <div className="font-bold text-blue-600 mb-4 px-2">CMS Menu</div>
      <nav className="flex flex-col gap-1">
        {currentMenu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-2 rounded text-sm ${
              pathname === item.href 
                ? "bg-blue-600 text-white" 
                : "text-gray-700 hover:bg-gray-200"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
