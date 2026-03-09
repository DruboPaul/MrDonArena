// Check admin user in MongoDB - verify password hash
const { MongoClient } = require('mongodb');

async function checkAdmin() {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db('portfolio_db');
        const users = db.collection('users');

        // Find admin user
        const admin = await users.findOne({ email: 'pauldruboraj064@gmail.com' });

        if (!admin) {
            console.log('❌ Admin user NOT found in database!');
            console.log('Run: node create_admin.js to create the admin user');
            return;
        }

        console.log('✓ Admin user found:');
        console.log('  Email:', admin.email);
        console.log('  Role:', admin.role);
        console.log('  Password hash:', admin.password_hash.substring(0, 20) + '...');
        console.log('  Hash type:', admin.password_hash.startsWith('$2') ? 'bcrypt' : 'other');
        console.log('  Created:', admin.created_at);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await client.close();
    }
}

checkAdmin();
