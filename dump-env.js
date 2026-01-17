
const fs = require('fs');
const content = fs.readFileSync('.env.local');
console.log("BASE64_START");
console.log(content.toString('base64'));
console.log("BASE64_END");
