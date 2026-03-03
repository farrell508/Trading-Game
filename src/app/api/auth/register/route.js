import { NextResponse } from 'next/server';
import { runQuery, getQuery } from '@/lib/db';
import crypto from 'crypto';

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(request) {
    try {
        const { username, password, nickname } = await request.json();

        if (!username || !password || !nickname) {
            return NextResponse.json({ error: 'Username, password, and nickname are required' }, { status: 400 });
        }

        // Check if user already exists
        const existingUser = await getQuery('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUser) {
            return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
        }

        // Create new user
        const hashedPassword = hashPassword(password);
        await runQuery(
            'INSERT INTO users (username, password, nickname) VALUES (?, ?, ?)',
            [username, hashedPassword, nickname]
        );

        return NextResponse.json({ message: 'User registered successfully' }, { status: 201 });
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
