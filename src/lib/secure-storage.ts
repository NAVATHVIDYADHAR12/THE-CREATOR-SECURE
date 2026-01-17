
const DB_NAME = 'SecureShareDB';
const STORE_NAME = 'protected_files';
const DB_VERSION = 2; // Bump version to force upgrade
const CHANNEL_NAME = 'secure_share_updates';

// Broadcast channel for real-time sync
let channelInstance: BroadcastChannel | null = null;

const getChannel = () => {
    return null as any; // Temporarily disabled to debug Illegal Constructor error
    /*
    if (typeof window === 'undefined') return null;
    if (!channelInstance) {
        try {
            if (typeof BroadcastChannel !== 'undefined') {
                channelInstance = new BroadcastChannel(CHANNEL_NAME);
            }
        } catch (e) {
            console.warn("BroadcastChannel initialization failed:", e);
        }
    }
    return channelInstance;
    */
};

export interface ProtectedFile {
    id: string;
    name: string;
    category: 'market' | 'vault'; // NEW: Distinguish between public market items and private vault
    type: 'image' | 'video' | 'document';
    src: string; // Helper for mock data (url) or base64
    originalSrc: string | null;
    date: string;
    price: number;
    watermarkSettings?: {
        text: string;
        opacity: number;
        rotation: number;
        isRepeated: boolean;
    };
}

let cachedDB: IDBDatabase | null = null;

const openDB = (): Promise<IDBDatabase> => {
    if (cachedDB) return Promise.resolve(cachedDB);

    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            const transaction = (event.target as IDBOpenDBRequest).transaction!;

            let store: IDBObjectStore;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                store.createIndex('category', 'category', { unique: false });
            } else {
                store = transaction.objectStore(STORE_NAME);
                if (!store.indexNames.contains('category')) {
                    store.createIndex('category', 'category', { unique: false });

                    // Migrate old data: default to 'vault'
                    const cursorRequest = store.openCursor();
                    cursorRequest.onsuccess = (e) => {
                        const cursor = (e.target as IDBRequest<IDBCursorWithValue>).result;
                        if (cursor) {
                            const update = cursor.value;
                            if (!update.category) {
                                update.category = 'vault';
                                cursor.update(update);
                            }
                            cursor.continue();
                        }
                    };
                }
            }
        };

        request.onsuccess = () => {
            const db = request.result;
            db.onclose = () => { cachedDB = null; };
            db.onversionchange = () => {
                db.close();
                cachedDB = null;
            };
            cachedDB = db;
            resolve(db);
        };
        request.onerror = () => reject(request.error);
    });
};

// Seed Data
const seedMarketData = async () => {
    const db = await openDB();
    return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        // robustly check if we have any market items
        const index = store.index('category');
        const countRequest = index.count('market'); // Check specifically for market items

        countRequest.onsuccess = () => {
            if (countRequest.result === 0) {
                // No market items, seed them
                const seedTransaction = db.transaction(STORE_NAME, 'readwrite');
                const seedStore = seedTransaction.objectStore(STORE_NAME);

                const mockMarketItems: ProtectedFile[] = [
                    {
                        id: 'mkt_1', name: 'Global Tech Trends 2025 Report', category: 'market', type: 'document',
                        src: '', originalSrc: null, date: new Date().toISOString(), price: 299,
                        watermarkSettings: { text: "PREVIEW", opacity: 0.2, rotation: -45, isRepeated: true }
                    },
                    {
                        id: 'mkt_2', name: 'Smart Agri-IoT Blueprints', category: 'market', type: 'image',
                        src: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&q=80',
                        originalSrc: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&q=80',
                        date: new Date(Date.now() - 86400000).toISOString(), price: 150,
                        watermarkSettings: { text: "CONFIDENTIAL", opacity: 0.5, rotation: 0, isRepeated: false }
                    },
                    {
                        id: 'mkt_3', name: 'FinTech Algo Trading Strategy', category: 'market', type: 'document',
                        src: '', originalSrc: null, date: new Date(Date.now() - 172800000).toISOString(), price: 500,
                    },
                    {
                        id: 'mkt_4', name: 'Drone Surveillance Footage - Sample', category: 'market', type: 'video',
                        src: 'https://media.istockphoto.com/id/1189966185/video/drone-flying-over-construction-site.mp4?s=mp4-640x640-is&k=20&c=Jv_qZwlqQGk0GkYw3A3wXz5x5x5x5x5x5x5x5x5x5x5',
                        originalSrc: null, date: new Date().toISOString(), price: 120,
                        watermarkSettings: { text: "LICENSED FOOTAGE", opacity: 0.4, rotation: 0, isRepeated: true }
                    }
                ];

                mockMarketItems.forEach(item => seedStore.add(item));

                seedTransaction.oncomplete = () => {
                    console.log("Seeded Market Data");
                    resolve();
                };
            } else {
                resolve();
            }
        };
        countRequest.onerror = () => reject(countRequest.error);
    });
};

// Internal helper to notify subscribers
const notifySubscribers = () => {
    if (typeof window !== 'undefined') {
        // Dispatch local window event
        window.dispatchEvent(new Event('secure-storage-update'));

        // Try BroadcastChannel if available (optional, for cross-tab)
        try {
            const ch = new BroadcastChannel(CHANNEL_NAME);
            ch.postMessage({ type: 'UPDATE' });
            ch.close();
        } catch (e) { /* ignore */ }
    }
};

export const db = {
    async getAllMetadata(): Promise<ProtectedFile[]> {
        await seedMarketData(); // Ensure seeded
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.getAll();
            request.onsuccess = () => {
                const files = request.result as ProtectedFile[];
                // Sort by date desc
                files.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                resolve(files);
            };
            request.onerror = () => reject(request.error);
        });
    },

    async getAllByCategory(category: 'market' | 'vault'): Promise<ProtectedFile[]> {
        await seedMarketData();
        const all = await this.getAllMetadata();
        return all.filter(f => f.category === category);
    },


    async getFile(id: string): Promise<ProtectedFile | undefined> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    async add(file: ProtectedFile): Promise<void> {
        console.log("Storage: Adding file", file.id);
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.add(file);
            transaction.oncomplete = () => {
                console.log("Storage: Add complete");
                notifySubscribers();
                resolve();
            };
            transaction.onerror = (e) => reject(transaction.error);
            request.onerror = (e) => reject(request.error);
        });
    },

    async update(file: ProtectedFile): Promise<void> {
        console.log("Storage: Updating file", file.id);
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.put(file);
            transaction.oncomplete = () => {
                console.log("Storage: Update complete");
                notifySubscribers();
                resolve();
            };
            transaction.onerror = (e) => reject(transaction.error);
            request.onerror = (e) => reject(request.error);
        });
    },

    async delete(id: string): Promise<void> {
        console.log("Storage: Deleting file...", id);
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.delete(id);
            transaction.oncomplete = () => {
                console.log("Storage: Delete transaction complete for", id);
                notifySubscribers();
                resolve();
            };
            transaction.onerror = (e) => {
                console.error("Storage: Transaction error on delete", e);
                reject(transaction.error);
            };
            request.onerror = (e) => {
                console.error("Storage: Request error on delete", e);
                reject(request.error);
            };
        });
    },

    async clearAll(): Promise<void> {
        console.log("Storage: Clearing all");
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.clear();
            transaction.oncomplete = () => {
                console.log("Storage: Clear all complete");
                notifySubscribers();
                resolve();
            };
            transaction.onerror = (e) => reject(transaction.error);
            request.onerror = (e) => reject(request.error);
        });
    },

    // Subscribe to updates
    subscribe(callback: () => void) {
        if (typeof window === 'undefined') return () => { };

        const eventHandler = () => callback();
        window.addEventListener('secure-storage-update', eventHandler);

        // Also try broadcast channel for cross-tab
        let ch: BroadcastChannel | null = null;
        try {
            ch = new BroadcastChannel(CHANNEL_NAME);
            ch.onmessage = (e) => {
                if (e.data?.type === 'UPDATE') callback();
            };
        } catch (e) { /* ignore */ }

        return () => {
            window.removeEventListener('secure-storage-update', eventHandler);
            if (ch) ch.close();
        };
    }
};
