import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

async function ensureUsersFile() {
    await ensureDataDir();
    try {
        await fs.access(USERS_FILE);
    } catch {
        await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
    }
}

import { User } from "@/lib/types";

export async function readUsers(): Promise<User[]> {
    await ensureUsersFile();
    const data = await fs.readFile(USERS_FILE, "utf-8");
    return JSON.parse(data);
}

export async function writeUsers(users: User[]) {
    await ensureUsersFile();
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}
