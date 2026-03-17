"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && user) {
      const role = user.role.toLowerCase();
      const pathParts = pathname.split('/').filter(Boolean);
      const mainPath = pathParts[0]; // e.g., 'admin', 'doctor', 'receptionist', 'patient'

      const rolePaths: Record<string, string> = {
        admin: 'admin',
        doctor: 'doctor',
        receptionist: 'receptionist',
        patient: 'patient'
      };

      // If the user is at a dashboard path that isn't theirs, redirect them
      if (rolePaths[role] && mainPath !== rolePaths[role] && Object.values(rolePaths).includes(mainPath)) {
        router.push(`/${rolePaths[role]}`);
      }
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading) return <div className="p-10 text-center">Loading...</div>;
  if (!user) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col bg-white">
        <Navbar />
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
