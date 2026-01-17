
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env.local');
const raw = fs.readFileSync(envPath);

console.log("File size:", raw.length);
console.log("Hex start:", raw.slice(0, 20).toString('hex'));

const str = raw.toString('utf8'); // Try to read as UTF-8
console.log("UTF-8 read preview:", str.slice(0, 50));

const str16 = raw.toString('utf16le'); // Try to read as UTF-16LE
console.log("UTF-16LE read preview:", str16.slice(0, 50));
