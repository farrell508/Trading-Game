import { create } from 'zustand';

export const useStore = create((set, get) => ({
    user: null, // { id, username, nickname, balance }
    currentPrice: 0,
    activePosition: null, // { entryPrice, amount, leverage, direction: 'LONG' | 'SHORT' }
    interval: '1m', // For chart fetching

    setUser: (user) => set({ user }),
    setCurrentPrice: (price) => set({ currentPrice: price }),
    setInterval: (interval) => set({ interval }),

    openPosition: async (direction, amount, leverage) => {
        const { currentPrice, user, activePosition } = get();
        if (activePosition || !user || currentPrice <= 0) return false;

        // Check if enough balance
        if (user.balance < amount) return false;

        set({
            activePosition: {
                entryPrice: currentPrice,
                amount,
                leverage,
                direction,
            },
            user: { ...user, balance: user.balance - amount }
        });

        // Persist the deduction to DB
        try {
            await fetch('/api/users/balance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, pnl: -amount }),
            });
        } catch (e) {
            console.error('Failed to save balance deduction', e);
        }

        return true;
    },

    closePosition: async () => {
        const { activePosition, currentPrice, user } = get();
        if (!activePosition || !user) return;

        // Calculate PnL
        const { entryPrice, amount, leverage, direction } = activePosition;
        const isLong = direction === 'LONG';
        const priceDiff = isLong ? currentPrice - entryPrice : entryPrice - currentPrice;
        const pnlPercentage = priceDiff / entryPrice;

        // Total PnL = Initial Investment * PnL% * Leverage
        const pnl = amount * pnlPercentage * leverage;

        // Final balance update = Return initial investment + PnL
        const newBalance = user.balance + amount + pnl;

        // Update backend: send only the net PnL (amount was already deducted when opening)
        try {
            await fetch('/api/users/balance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, pnl: amount + pnl }),
            });
        } catch (e) {
            console.error('Failed to save balance', e);
        }

        set({
            activePosition: null,
            user: { ...user, balance: newBalance }
        });
    }
}));
