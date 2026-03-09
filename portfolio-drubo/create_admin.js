// Quick script to create admin user in MongoDB
// Run this with: node create_admin.js

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

// Password hashing using bcrypt (matches Python's passlib bcrypt)
function hashPassword(password) {
    const saltRounds = 12; // bcrypt default
    return bcrypt.hashSync(password, saltRounds);
}

async function createAdmin() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db('portfolio_db');
        const users = db.collection('users');

        // Delete any existing admin user to recreate with correct password
        await users.deleteOne({ email: 'pdrubo064@gmail.com' });
        console.log('Removed any existing admin user');

        // Create admin user with bcrypt hashed password
        const admin = {
            email: 'pdrubo064@gmail.com',
            password_hash: hashPassword('drubothedon18208012'),
            role: 'admin',
            created_at: new Date()
        };

        await users.insertOne(admin);

        console.log('✓ Admin user created successfully!');
        console.log('');
        console.log('========================================');
        console.log('   YOUR ADMIN CREDENTIALS');
        console.log('========================================');
        console.log('Email:    pdrubo064@gmail.com');
        console.log('Password: drubothedon18208012');
        console.log('========================================');
        console.log('');
        console.log('You can now login at http://localhost:3000/drubo');

    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        await client.close();
    }
}

createAdmin();
