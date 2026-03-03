import { NextResponse } from 'next/server';
import { allQuery } from '@/lib/db';

export async function GET() {
    try {
        // Fetch top 100 users by balance
        const leaderboard = await allQuery(
            'SELECT id, username, nickname, balance FROM users ORDER BY balance DESC LIMIT 100'
        );

        return NextResponse.json(leaderboard, { status: 200 });
    } catch (error) {
        console.error('Leaderboard fetch error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
