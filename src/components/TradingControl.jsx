'use client';

import React, { useState } from 'react';
import { useStore } from '@/store/useStore';

export function TradingControl() {
    const { user, currentPrice, activePosition, openPosition, closePosition } = useStore();
    const [leverage, setLeverage] = useState(1);
    const [amount, setAmount] = useState(100);

    // Calculated PnL for active position
    const getPnL = () => {
        if (!activePosition || currentPrice <= 0) return { pnl: 0, pnlPercentage: 0 };

        const { entryPrice, amount: posAmount, leverage: posLeverage, direction } = activePosition;
        const isLong = direction === 'LONG';
        const priceDiff = isLong ? currentPrice - entryPrice : entryPrice - currentPrice;
        const percentChange = priceDiff / entryPrice;

        // Leverage multiplies the return percentage on the initial margin
        const pnlPercentage = percentChange * posLeverage * 100;
        const pnlValue = posAmount * percentChange * posLeverage;

        return {
            pnlValue,
            pnlPercentage
        };
    };

    const { pnlValue, pnlPercentage } = getPnL();
    const isProfit = pnlValue >= 0;

    const handleTrade = (direction) => {
        if (!user) {
            alert('Please login first!');
            return;
        }
        if (amount <= 0 || amount > user.balance) {
            alert('Invalid amount or insufficient balance!');
            return;
        }
        openPosition(direction, amount, leverage);
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full text-white shadow-xl">
            <div className="mb-4">
                <h2 className="text-xl font-bold mb-1">Trading Control</h2>
                <div className="flex justify-between items-center text-sm text-gray-400">
                    <span>Current BTC Price</span>
                    <span className="font-mono text-lg text-white">${currentPrice.toFixed(2)}</span>
                </div>
            </div>

            {/* Active Position Section */}
            {activePosition ? (
                <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 mb-6">
                    <div className="flex justify-between items-center mb-3">
                        <span className="font-semibold text-gray-300">Active Position</span>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${activePosition.direction === 'LONG' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {activePosition.direction} {activePosition.leverage}x
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                            <p className="text-gray-500">Entry / Margin</p>
                            <p className="font-mono">${activePosition.entryPrice.toFixed(2)} / ${activePosition.amount.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-gray-500">Unrealized PnL</p>
                            <p className={`font-mono font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                                {isProfit ? '+' : '-'}${Math.abs(pnlValue).toFixed(2)} ({isProfit ? '+' : '-'}{Math.abs(pnlPercentage).toFixed(2)}%)
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => closePosition()}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 transition font-bold rounded-lg shadow-lg"
                    >
                        Close Position
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Controls to Open Position */}
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Leverage: <span className="text-white font-bold">{leverage}x</span></span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={leverage}
                            onChange={(e) => setLeverage(parseInt(e.target.value))}
                            className="w-full accent-blue-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>1x</span>
                            <span>25x</span>
                            <span>50x</span>
                            <span>75x</span>
                            <span>100x</span>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Margin Amount</span>
                            <span className="text-gray-400">Balance: ${user?.balance?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(Number(e.target.value))}
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-3 pl-8 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            />
                            <button
                                onClick={() => setAmount(user?.balance || 0)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-gray-300"
                            >
                                MAX
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => handleTrade('LONG')}
                            className="flex-1 py-4 bg-green-600 hover:bg-green-500 transition rounded-xl font-bold shadow-lg shadow-green-900/20"
                        >
                            Long (Buy)
                        </button>
                        <button
                            onClick={() => handleTrade('SHORT')}
                            className="flex-1 py-4 bg-red-600 hover:bg-red-500 transition rounded-xl font-bold shadow-lg shadow-red-900/20"
                        >
                            Short (Sell)
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
