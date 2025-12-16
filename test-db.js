const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/creater-secure-edu';

console.log('Attempting to connect to MongoDB at:', MONGODB_URI);

mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log('Successfully connected to MongoDB!');
        process.exit(0);
    })
    .catch((err) => {
        console.error('Connection error:', err.message);
        process.exit(1);
    });
