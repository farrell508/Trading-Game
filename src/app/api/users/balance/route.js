import { NextResponse } from 'next/server';
import { getQuery, runQuery } from '@/lib/db';

// Get current balance
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
        }

        const user = await getQuery('SELECT balance FROM users WHERE id = ?', [userId]);

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ balance: user.balance }, { status: 200 });
    } catch (error) {
        console.error('Balance fetch error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// Update balance manually (e.g., after a trade completes on the client side)
// Note: In a real system, you'd calculate this entirely server-side to prevent cheating,
// but for this simulator, accepting a PnL works.
export async function POST(request) {
    try {
        const { userId, pnl } = await request.json();

        if (!userId || typeof pnl !== 'number') {
            return NextResponse.json({ error: 'User ID and valid PnL are required' }, { status: 400 });
        }

        // Use a transaction/atomic update
        await runQuery('UPDATE users SET balance = balance + ? WHERE id = ?', [pnl, userId]);

        // Fetch updated balance
        const updatedUser = await getQuery('SELECT balance FROM users WHERE id = ?', [userId]);

        return NextResponse.json({ balance: updatedUser.balance }, { status: 200 });
    } catch (error) {
        console.error('Balance update error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
