# [PART SEED] Seed script to create admin user and demo projects
import asyncio
from app.db.mongo import client
from app.core.security import hash_password
from datetime import datetime

async def seed():
    db = client['portfolio_db']
    # Create admin if not exists
    admin = await db.users.find_one({'email':'admin@example.com'})
    if not admin:
        await db.users.insert_one({'email':'admin@example.com','password_hash':hash_password('secret'),'role':'admin','created_at':datetime.utcnow()})
        print('Admin created: admin@example.com / secret')
    # Insert demo project
    demo = await db.projects.find_one({'slug':'demo-forest'})
    if not demo:
        await db.projects.insert_one({'title':'Demo Forest Project','slug':'demo-forest','description':'A demo project created by seed script','long_description':'<p>Demo content</p>','tags':['demo','forest'],'published':True,'created_at':datetime.utcnow()})
        print('Demo project created')

if __name__ == '__main__':
    asyncio.run(seed())
