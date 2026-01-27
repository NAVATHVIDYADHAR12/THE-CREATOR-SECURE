import { NextRequest, NextResponse } from 'next/server';
import { db as neonDb } from '@/lib/neon-db';

// POST /api/purchases - Create a purchase (buy license)
export async function POST(request: NextRequest) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const body = await request.json();
        const { buyerId, fileId } = body;

        if (!buyerId || !fileId) {
            return NextResponse.json({ error: 'buyerId and fileId are required' }, { status: 400 });
        }

        // Check if already purchased
        const alreadyPurchased = await neonDb.hasPurchased(buyerId, fileId);
        if (alreadyPurchased) {
            return NextResponse.json({ error: 'Already purchased' }, { status: 409 });
        }

        // Get file to check price
        const file = await neonDb.getFileById(fileId);
        if (!file) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        // Check wallet balance
        const balance = await neonDb.getWalletBalance(buyerId);
        if (balance < file.price) {
            return NextResponse.json({
                error: 'Insufficient funds',
                required: file.price,
                available: balance
            }, { status: 402 });
        }

        // Create purchase
        const purchase = await neonDb.createPurchase(buyerId, fileId, file.price);

        // Deduct from wallet
        await neonDb.updateWalletBalance(buyerId, balance - file.price);

        // Create transaction record
        await neonDb.createTransaction({
            user_id: buyerId,
            type: 'debit',
            amount: file.price,
            description: `License: ${file.name}`,
            reference_id: purchase.id
        });

        return NextResponse.json({
            success: true,
            purchase,
            newBalance: balance - file.price
        }, { status: 201 });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to create purchase' }, { status: 500 });
    }
}

// GET /api/purchases?userId=xxx - Get user's purchases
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

        const purchases = await neonDb.getUserPurchases(userId);
        return NextResponse.json({ purchases });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch purchases' }, { status: 500 });
    }
}
