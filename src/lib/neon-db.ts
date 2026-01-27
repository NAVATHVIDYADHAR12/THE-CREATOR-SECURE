import { neon, neonConfig } from '@neondatabase/serverless';

// Enable connection pooling for serverless environments
neonConfig.fetchConnectionCache = true;

// Get the database URL from environment variables
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    console.warn('DATABASE_URL not set - database operations will fail');
}

// Create a SQL query function
export const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

// Types
export interface User {
    id: string;
    email: string | null;
    display_name: string | null;
    role: 'agency' | 'client' | 'admin';
    wallet_balance: number;
    created_at: string;
    updated_at: string;
}

export interface FileMetadata {
    id: string;
    owner_id: string | null;
    name: string;
    type: 'image' | 'video' | 'document';
    category: 'market' | 'vault';
    price: number;
    preview_url: string | null;
    original_url: string | null;
    watermark_text: string | null;
    watermark_opacity: number | null;
    watermark_rotation: number | null;
    watermark_repeated: boolean;
    file_size_bytes: number | null;
    mime_type: string | null;
    created_at: string;
    updated_at: string;
}

export interface Purchase {
    id: string;
    buyer_id: string;
    file_id: string;
    price_paid: number;
    purchased_at: string;
}

export interface Transaction {
    id: string;
    user_id: string;
    type: 'credit' | 'debit';
    amount: number;
    description: string | null;
    reference_id: string | null;
    created_at: string;
}

// Database helper functions
export const db = {
    // Check if database is connected
    isConnected(): boolean {
        return sql !== null;
    },

    // ============ FILES ============

    async getMarketFiles(limit = 50, offset = 0): Promise<FileMetadata[]> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            SELECT * FROM files 
            WHERE category = 'market' 
            ORDER BY created_at DESC 
            LIMIT ${limit} OFFSET ${offset}
        `;
        return result as FileMetadata[];
    },

    async getVaultFiles(ownerId: string, limit = 50, offset = 0): Promise<FileMetadata[]> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            SELECT * FROM files 
            WHERE category = 'vault' AND owner_id = ${ownerId}
            ORDER BY created_at DESC 
            LIMIT ${limit} OFFSET ${offset}
        `;
        return result as FileMetadata[];
    },

    async getFileById(id: string): Promise<FileMetadata | null> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`SELECT * FROM files WHERE id = ${id}`;
        return result[0] as FileMetadata || null;
    },

    async getFileContent(fileId: string): Promise<{ preview_data: string | null; original_data: string | null } | null> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`SELECT preview_data, original_data FROM file_content WHERE file_id = ${fileId}`;
        return result[0] || null;
    },

    async createFile(file: Omit<FileMetadata, 'id' | 'created_at' | 'updated_at'>, previewData?: string, originalData?: string): Promise<FileMetadata> {
        if (!sql) throw new Error('Database not connected');

        // Insert file metadata
        const result = await sql`
            INSERT INTO files (name, owner_id, type, category, price, preview_url, original_url, 
                               watermark_text, watermark_opacity, watermark_rotation, watermark_repeated,
                               file_size_bytes, mime_type)
            VALUES (${file.name}, ${file.owner_id}, ${file.type}, ${file.category}, ${file.price},
                    ${file.preview_url}, ${file.original_url}, ${file.watermark_text}, 
                    ${file.watermark_opacity}, ${file.watermark_rotation}, ${file.watermark_repeated},
                    ${file.file_size_bytes}, ${file.mime_type})
            RETURNING *
        `;

        const newFile = result[0] as FileMetadata;

        // If we have content data, insert it separately
        if (previewData || originalData) {
            await sql`
                INSERT INTO file_content (file_id, preview_data, original_data)
                VALUES (${newFile.id}, ${previewData || null}, ${originalData || null})
            `;
        }

        return newFile;
    },

    async updateFile(id: string, updates: Partial<FileMetadata>): Promise<FileMetadata | null> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            UPDATE files 
            SET name = COALESCE(${updates.name}, name),
                category = COALESCE(${updates.category}, category),
                price = COALESCE(${updates.price}, price),
                watermark_text = COALESCE(${updates.watermark_text}, watermark_text),
                updated_at = NOW()
            WHERE id = ${id}
            RETURNING *
        `;
        return result[0] as FileMetadata || null;
    },

    async deleteFile(id: string): Promise<boolean> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`DELETE FROM files WHERE id = ${id} RETURNING id`;
        return result.length > 0;
    },

    // ============ PURCHASES ============

    async hasPurchased(buyerId: string, fileId: string): Promise<boolean> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            SELECT 1 FROM purchases WHERE buyer_id = ${buyerId} AND file_id = ${fileId}
        `;
        return result.length > 0;
    },

    async createPurchase(buyerId: string, fileId: string, pricePaid: number): Promise<Purchase> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            INSERT INTO purchases (buyer_id, file_id, price_paid)
            VALUES (${buyerId}, ${fileId}, ${pricePaid})
            RETURNING *
        `;
        return result[0] as Purchase;
    },

    async getUserPurchases(userId: string): Promise<(Purchase & { file: FileMetadata })[]> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            SELECT p.*, row_to_json(f.*) as file
            FROM purchases p
            JOIN files f ON p.file_id = f.id
            WHERE p.buyer_id = ${userId}
            ORDER BY p.purchased_at DESC
        `;
        return result as (Purchase & { file: FileMetadata })[];
    },

    // ============ WALLET & TRANSACTIONS ============

    async getWalletBalance(userId: string): Promise<number> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`SELECT wallet_balance FROM users WHERE id = ${userId}`;
        return result[0]?.wallet_balance || 0;
    },

    async updateWalletBalance(userId: string, newBalance: number): Promise<void> {
        if (!sql) throw new Error('Database not connected');
        await sql`UPDATE users SET wallet_balance = ${newBalance}, updated_at = NOW() WHERE id = ${userId}`;
    },

    async createTransaction(tx: Omit<Transaction, 'id' | 'created_at'>): Promise<Transaction> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            INSERT INTO transactions (user_id, type, amount, description, reference_id)
            VALUES (${tx.user_id}, ${tx.type}, ${tx.amount}, ${tx.description}, ${tx.reference_id})
            RETURNING *
        `;
        return result[0] as Transaction;
    },

    async getTransactionHistory(userId: string, limit = 20): Promise<Transaction[]> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`
            SELECT * FROM transactions 
            WHERE user_id = ${userId} 
            ORDER BY created_at DESC 
            LIMIT ${limit}
        `;
        return result as Transaction[];
    },

    // ============ USERS ============

    async getOrCreateUser(email: string, displayName?: string): Promise<User> {
        if (!sql) throw new Error('Database not connected');

        // Try to get existing user
        let result = await sql`SELECT * FROM users WHERE email = ${email}`;

        if (result.length === 0) {
            // Create new user with default balance
            result = await sql`
                INSERT INTO users (email, display_name, wallet_balance)
                VALUES (${email}, ${displayName || email.split('@')[0]}, 1000.00)
                RETURNING *
            `;
        }

        return result[0] as User;
    },

    async getUserById(id: string): Promise<User | null> {
        if (!sql) throw new Error('Database not connected');
        const result = await sql`SELECT * FROM users WHERE id = ${id}`;
        return result[0] as User || null;
    }
};

export default db;
