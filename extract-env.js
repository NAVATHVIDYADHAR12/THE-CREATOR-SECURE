
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env.local');
const raw = fs.readFileSync(envPath);
const str16 = raw.toString('utf16le');

console.log("---START-ENV---");
console.log(str16);
console.log("---END-ENV---");
