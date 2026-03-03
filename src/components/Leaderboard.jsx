'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

export function Leaderboard() {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const currentUser = useStore((state) => state.user);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await fetch('/api/users/leaderboard');
                const data = await res.json();
                setLeaders(data);
            } catch (err) {
                console.error('Failed to fetch leaderboard', err);
            } finally {
                setLoading(false);
            }
        };

        // Initial fetch
        fetchLeaderboard();

        // Refresh every 10 seconds
        const interval = setInterval(fetchLeaderboard, 10000);
        return () => clearInterval(interval);
    }, []);

    if (loading && leaders.length === 0) {
        return (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full animate-pulse">
                <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-10 bg-gray-700 rounded"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full shadow-xl flex flex-col h-full max-h-[800px]">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <span>🏆</span> Leaderboard
                </h2>
                <span className="text-xs text-gray-400">Updates every 10s</span>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                {leaders.map((leader, index) => {
                    const isCurrentUser = currentUser?.id === leader.id;
                    return (
                        <div
                            key={leader.id}
                            className={`flex items-center justify-between p-3 rounded-lg border text-sm transition-colors ${isCurrentUser
                                    ? 'bg-blue-600/20 border-blue-500 text-blue-100'
                                    : 'bg-gray-900 border-gray-700 hover:border-gray-500'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs
                  ${index === 0 ? 'bg-yellow-500 text-yellow-900 border border-yellow-300' : ''}
                  ${index === 1 ? 'bg-gray-300 text-gray-800 border border-gray-100' : ''}
                  ${index === 2 ? 'bg-orange-600 text-orange-100 border border-orange-400' : ''}
                  ${index > 2 ? 'bg-gray-800 border border-gray-600' : ''}
                `}>
                                    {index + 1}
                                </div>
                                <span className="font-medium truncate max-w-[120px]">{leader.nickname}</span>
                            </div>
                            <span className={`font-mono font-bold ${isCurrentUser ? 'text-blue-300' : 'text-green-400'}`}>
                                ${leader.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </div>
                    );
                })}
                {leaders.length === 0 && !loading && (
                    <div className="text-gray-500 text-center py-4 text-sm">No players yet. Be the first!</div>
                )}
            </div>
        </div>
    );
}
