
const fs = require('fs');
try {
    const content = fs.readFileSync('.env.local', 'utf16le');
    console.log('Read ' + content.length + ' chars.');
    fs.writeFileSync('.env.local', content.trim(), 'utf8');
    console.log('Successfully converted .env.local to UTF-8');
} catch (e) {
    console.error('Error:', e);
    process.exit(1);
}
