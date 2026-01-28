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
    try {
        return JSON.parse(data);
    } catch (error) {
        console.error("JSON Parse Error in readUsers, resetting DB:", error);
        await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
        return [];
    }
}

export async function writeUsers(users: User[]) {
    await ensureUsersFile();
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

// SEARCH PROFILES DB
const SEARCH_Ref_FILE = path.join(DATA_DIR, "search_profiles.json");
import { SearchProfile } from "@/lib/types";

async function ensureSearchFile() {
    await ensureDataDir();
    try {
        await fs.access(SEARCH_Ref_FILE);
    } catch {
        await fs.writeFile(SEARCH_Ref_FILE, JSON.stringify([], null, 2));
    }
}

export async function readSearchProfiles(): Promise<SearchProfile[]> {
    await ensureSearchFile();
    const data = await fs.readFile(SEARCH_Ref_FILE, "utf-8");
    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

export async function writeSearchProfiles(profiles: SearchProfile[]) {
    await ensureSearchFile();
    await fs.writeFile(SEARCH_Ref_FILE, JSON.stringify(profiles, null, 2));
}

// TEAMS DB
const TEAMS_FILE = path.join(DATA_DIR, "teams.json");
import { Team, ChatMessage } from "@/lib/types";

async function ensureTeamsFile() {
    await ensureDataDir();
    try {
        await fs.access(TEAMS_FILE);
    } catch {
        // Seed initial mock teams if empty
        const initialTeams: Team[] = [];
        await fs.writeFile(TEAMS_FILE, JSON.stringify(initialTeams, null, 2));
    }
}

export async function readTeams(): Promise<Team[]> {
    await ensureTeamsFile();
    const data = await fs.readFile(TEAMS_FILE, "utf-8");
    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

export async function writeTeams(teams: Team[]) {
    await ensureTeamsFile();
    await fs.writeFile(TEAMS_FILE, JSON.stringify(teams, null, 2));
}

// CHAT DB
const CHAT_FILE = path.join(DATA_DIR, "team_chats.json");

async function ensureChatFile() {
    await ensureDataDir();
    try {
        await fs.access(CHAT_FILE);
    } catch {
        await fs.writeFile(CHAT_FILE, JSON.stringify([], null, 2));
    }
}

export async function readChatMessages(): Promise<ChatMessage[]> {
    await ensureChatFile();
    const data = await fs.readFile(CHAT_FILE, "utf-8");
    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

export async function writeChatMessages(messages: ChatMessage[]) {
    await ensureChatFile();
    await fs.writeFile(CHAT_FILE, JSON.stringify(messages, null, 2));
}
