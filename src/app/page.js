'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { AuthModal } from '@/components/AuthModal';
import { TradingChart } from '@/components/TradingChart';
import { TradingControl } from '@/components/TradingControl';
import { Leaderboard } from '@/components/Leaderboard';

export default function Home() {
  const { user, setUser, interval, setInterval } = useStore();

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-blue-500/30">
      {!user && <AuthModal />}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur-md border-b border-gray-800 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
              ₿
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              CoinSimulator
            </h1>
          </div>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm text-gray-400">Wallet Balance</span>
                  <span className="font-mono font-bold text-green-400">
                    ${user.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="h-8 w-px bg-gray-700 hidden sm:block"></div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-300">{user.nickname}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm bg-gray-800 hover:bg-red-500/20 hover:text-red-400 border border-gray-700 hover:border-red-500/50 px-3 py-1.5 rounded-lg transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <span className="text-sm text-gray-400">Not logged in</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Chart & Trading Controls */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* Chart Section */}
            <section className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl p-4 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition duration-500 pointer-events-none"></div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-lg font-bold text-gray-200">BTC/USDT</h2>
                  <div className="flex bg-gray-800 rounded-lg p-1 border border-gray-700">
                    {['1m', '3m', '5m', '10m'].map(tf => (
                      <button
                        key={tf}
                        onClick={() => setInterval(tf)}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition ${interval === tf
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
                          }`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  <span className="text-xs text-green-500 font-medium">Live</span>
                </div>
              </div>

              <div className="h-[400px] w-full bg-gray-950 rounded-xl border border-gray-800 relative z-10 overflow-hidden">
                <TradingChart />
              </div>
            </section>

            {/* Trading Control Section */}
            <section className="relative z-10">
              <TradingControl />
            </section>
          </div>

          {/* Right Column: Leaderboard */}
          <div className="lg:col-span-4 flex flex-col gap-8 h-full">
            <section className="flex-1 min-h-[500px]">
              <Leaderboard />
            </section>
          </div>

        </div>
      </div>
    </main>
  );
}
