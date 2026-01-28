const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

console.log("CWD:", process.cwd());
console.log("DATA_DIR:", DATA_DIR);
console.log("USERS_FILE:", USERS_FILE);

try {
    if (!fs.existsSync(DATA_DIR)) {
        console.log("Creating DATA_DIR...");
        fs.mkdirSync(DATA_DIR, { recursive: true });
    } else {
        console.log("DATA_DIR exists.");
    }

    if (!fs.existsSync(USERS_FILE)) {
        console.log("Creating USERS_FILE...");
        fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
    } else {
        console.log("USERS_FILE exists.");
        const content = fs.readFileSync(USERS_FILE, 'utf-8');
        console.log("Content length:", content.length);
        console.log("Content preview:", content.substring(0, 100));

        try {
            const data = JSON.parse(content);
            console.log("JSON Parse Success. User count:", data.length);
        } catch (e) {
            console.error("JSON Parse FAILED:", e.message);
            console.log("Attempting to fix corrupted file...");
            fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
            console.log("Reset USERS_FILE to empty array.");
        }
    }

    console.log("DB Check Complete. No obvious FS errors found.");

} catch (e) {
    console.error("FS Operation Failed:", e);
}
