"use client";

// ISOLATED STORAGE FOR REAL WORLD MENTORSHIP
// DB Name is different from the main businessman app to ensure separation.

const DB_NAME = 'RealWorldMentorshipDB';
const STORE_NAME = 'mentorship_files';
const DB_VERSION = 1;

export interface MentorshipFile {
    id: string;
    name: string;
    type: 'image' | 'video' | 'document';
    src: string; // Base64 or Blob URL
    date: string;
    owner: string; // 'student' or 'professional'
    category: 'market' | 'vault';
    price?: number; // Only for market items
    description?: string;
}

const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                store.createIndex('category', 'category', { unique: false });
                store.createIndex('owner', 'owner', { unique: false });
            }
        };
    });
};

export const mentorshipStorage = {
    addFile: async (file: MentorshipFile) => {
        const db = await openDB();
        return new Promise<void>((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.add(file);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    getFilesByCategory: async (category: 'market' | 'vault'): Promise<MentorshipFile[]> => {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('category');
            const request = index.getAll(category);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    deleteFile: async (id: string) => {
        const db = await openDB();
        return new Promise<void>((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    seedMarketData: async () => {
        const db = await openDB();
        return new Promise<void>((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const index = store.index('category');
            const countRequest = index.count('market');

            countRequest.onsuccess = () => {
                if (countRequest.result === 0) {
                    const seedTrans = db.transaction(STORE_NAME, 'readwrite');
                    const seedStore = seedTrans.objectStore(STORE_NAME);

                    const mockItems: MentorshipFile[] = [
                        {
                            id: 'm1',
                            name: 'Senior Dev Mentorship Package',
                            type: 'document',
                            src: '', // Placeholder
                            date: new Date().toISOString(),
                            owner: 'professional',
                            category: 'market',
                            price: 150,
                            description: '4 weekly sessions + code review'
                        },
                        {
                            id: 'm2',
                            name: 'React Native Boilerplate Pro',
                            type: 'document',
                            src: '',
                            date: new Date().toISOString(),
                            owner: 'professional',
                            category: 'market',
                            price: 50,
                            description: 'Production ready template with auth flow'
                        }
                    ];

                    mockItems.forEach(item => seedStore.add(item));
                    resolve();
                } else {
                    resolve();
                }
            };
            countRequest.onerror = () => reject(countRequest.error);
        });
    }
};
