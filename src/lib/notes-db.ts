
import path from 'path';
import { readFile, writeFile } from 'fs/promises';

const DB_PATH = path.join(process.cwd(), 'data', 'notes.json');

export interface Note {
    _id: string;
    title: string;
    type: string; // "Full Notes" | "Question Paper" | "Summary"
    author: string;
    college: string;
    course: string;
    year: string;
    price: string;
    rating: number;
    description: string;
    previewUrl?: string; // Cover image
    fileUrl?: string; // Actual file link (PDF etc)
    createdAt: string;
}

// Seed data based on the mock data in NoteStore.tsx
const SEED_NOTES: Note[] = [
    {
        _id: "1",
        title: "Data Structures & Algorithms",
        type: "Full Notes",
        author: "Rajesh K.",
        college: "IIT Delhi",
        course: "B.Tech CS",
        year: "2nd Year",
        price: "60",
        rating: 4.8,
        description: "Comprehensive notes covering arrays, linked lists, trees, graphs, and dynamic programming.",
        createdAt: new Date().toISOString()
    },
    {
        _id: "2",
        title: "Engineering Physics Sem 1",
        type: "Question Paper",
        author: "Admin",
        college: "MIT Manipal",
        course: "B.Tech",
        year: "1st Year",
        price: "20",
        rating: 4.5,
        description: "Previous year question papers with solved examples.",
        createdAt: new Date().toISOString()
    },
    {
        _id: "3",
        title: "Organic Chemistry Deep Dive",
        type: "Full Notes",
        author: "Sneha P.",
        college: "BITS Pilani",
        course: "B.Sc Chem",
        year: "3rd Year",
        price: "60",
        rating: 4.9,
        description: "Detailed reaction mechanisms and synthesis strategies.",
        createdAt: new Date().toISOString()
    },
    {
        _id: "4",
        title: "Microprocessors Unit 1-5",
        type: "Full Notes",
        author: "Amit V.",
        college: "VIT Vellore",
        course: "ECE",
        year: "3rd Year",
        price: "60",
        rating: 4.2,
        description: "8085 and 8086 architecture, programming and interfacing.",
        createdAt: new Date().toISOString()
    },
    {
        _id: "5",
        title: "Calculus II - 2023 Paper",
        type: "Question Paper",
        author: "Library",
        college: "NIT Trichy",
        course: "B.Tech",
        year: "1st Year",
        price: "20",
        rating: 4.0,
        description: "End semester examination paper for Calculus II.",
        createdAt: new Date().toISOString()
    }
];

export async function readNotes(): Promise<Note[]> {
    try {
        const data = await readFile(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist, create it with seed data
        await saveNotes(SEED_NOTES);
        return SEED_NOTES;
    }
}

export async function saveNotes(notes: Note[]): Promise<void> {
    await writeFile(DB_PATH, JSON.stringify(notes, null, 2));
}

export async function addNote(note: Omit<Note, '_id' | 'createdAt' | 'rating'>): Promise<Note> {
    const notes = await readNotes();
    const newNote: Note = {
        ...note,
        _id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        rating: 0 // New notes start with 0 rating
    };
    notes.unshift(newNote);
    await saveNotes(notes);
    return newNote;
}
