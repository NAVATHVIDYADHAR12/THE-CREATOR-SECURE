"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
    LayoutDashboard,
    Calendar,
    Award,
    Settings,
    LogOut,
    PlusCircle,
} from "lucide-react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { data: session, status } = useSession();

    if (status === "loading") return null;
    if (status === "unauthenticated") redirect("/auth/signin");

    const isOrganizer = session?.user?.role === "organizer";

    return (
        <div className="min-h-screen bg-neon-dark flex">
            {/* Sidebar */}
            <aside className="w-64 bg-black/50 border-r border-white/10 flex flex-col fixed h-full">
                <div className="p-6 border-b border-white/10">
                    <h1 className="text-2xl font-bold text-neon-cyan">CS.Edu</h1>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">
                        {isOrganizer ? "Organizer Panel" : "Student Portal"}
                    </p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-neon-blue transition-colors"
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </Link>
                    <Link
                        href="/dashboard/events"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-neon-blue transition-colors"
                    >
                        <Calendar size={20} />
                        My Events
                    </Link>
                    {!isOrganizer && (
                        <Link
                            href="/dashboard/certificates"
                            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/5 hover:text-neon-blue transition-colors"
                        >
                            <Award size={20} />
                            Certificates
                        </Link>
                    )}
                    {isOrganizer && (
                        <Link
                            href="/events/create"
                            className="flex items-center gap-3 px-4 py-3 rounded-lg text-neon-purple bg-neon-purple/10 hover:bg-neon-purple/20 transition-colors"
                        >
                            <PlusCircle size={20} />
                            Create Event
                        </Link>
                    )}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <button className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <LogOut size={20} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8">{children}</main>
        </div>
    );
}
