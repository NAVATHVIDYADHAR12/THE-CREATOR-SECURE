import { NextRequest, NextResponse } from 'next/server';
import { db as neonDb } from '@/lib/neon-db';

// GET /api/wallet?userId=xxx - Get wallet balance and transactions
export async function GET(request: NextRequest) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 });
        }

        const balance = await neonDb.getWalletBalance(userId);
        const transactions = await neonDb.getTransactionHistory(userId, 20);

        return NextResponse.json({ balance, transactions });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch wallet data' }, { status: 500 });
    }
}

// POST /api/wallet - Add funds to wallet
export async function POST(request: NextRequest) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const body = await request.json();
        const { userId, amount, description } = body;

        if (!userId || !amount) {
            return NextResponse.json({ error: 'userId and amount are required' }, { status: 400 });
        }

        if (amount <= 0) {
            return NextResponse.json({ error: 'Amount must be positive' }, { status: 400 });
        }

        // Get current balance
        const currentBalance = await neonDb.getWalletBalance(userId);
        const newBalance = currentBalance + amount;

        // Update balance
        await neonDb.updateWalletBalance(userId, newBalance);

        // Create transaction record
        const transaction = await neonDb.createTransaction({
            user_id: userId,
            type: 'credit',
            amount: amount,
            description: description || 'Wallet top-up',
            reference_id: null
        });

        return NextResponse.json({
            success: true,
            newBalance,
            transaction
        }, { status: 201 });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to add funds' }, { status: 500 });
    }
}
