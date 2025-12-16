"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Shield, Calendar } from "lucide-react";
import Link from "next/link";
import { User as UserType } from "@/lib/types";

export default function AdminPanel() {
    const [users, setUsers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch("/api/users");
                if (res.ok) {
                    const data = await res.json();
                    setUsers(data);
                }
            } catch (error) {
                console.error("Failed to fetch users:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    return (
        <div className="min-h-screen pt-32 px-6 md:px-12 bg-neon-dark relative">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-neon-purple/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-neon-blue/10 rounded-full blur-[100px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 max-w-7xl mx-auto"
            >
                <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">Admin Panel</h1>
                        <p className="text-gray-400">Manage system users and view responses</p>
                    </div>
                    <div className="flex gap-4 items-center">
                        <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-xl backdrop-blur-sm">
                            <span className="block text-2xl font-bold text-neon-cyan">{users.length}</span>
                            <span className="text-sm text-gray-400">Total Users</span>
                        </div>
                        <Link
                            href="/"
                            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium text-white transition-colors border border-white/10 flex items-center gap-2 h-fit"
                        >
                            <span>←</span> Back to Home
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-cyan"></div>
                    </div>
                ) : (
                    <div className="bg-white/5 backdrop-blur-md rounded-xl border border-white/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 text-gray-400 text-xs uppercase border-b border-white/10">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Name</th>
                                        <th className="px-6 py-4 font-medium">Email</th>
                                        <th className="px-6 py-4 font-medium">Role</th>
                                        <th className="px-6 py-4 font-medium">Joined Date</th>
                                        <th className="px-6 py-4 font-medium">ID</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                                No users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((user) => (
                                            <tr
                                                key={user._id}
                                                className="hover:bg-white/5 transition-colors group"
                                            >
                                                <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-neon-purple/20 flex items-center justify-center text-neon-purple font-bold text-xs">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    {user.name}
                                                </td>
                                                <td className="px-6 py-4 text-gray-300">
                                                    <div className="flex items-center gap-2">
                                                        <Mail size={14} className="text-gray-500" />
                                                        {user.email}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${user.role === 'admin'
                                                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                                            : 'bg-neon-blue/10 text-neon-cyan border-neon-blue/20'
                                                        }`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-400 text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={14} className="text-gray-500" />
                                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-500 text-xs font-mono">
                                                    <div className="flex items-center gap-2">
                                                        <Shield size={14} />
                                                        {user._id ? user._id.slice(0, 8) : 'N/A'}...
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
