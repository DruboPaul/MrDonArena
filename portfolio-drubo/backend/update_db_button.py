
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

uri = "mongodb+srv://pauldruboraj064_db_user:ULiacCVpni0aqUvJ@cluster0.r7shnch.mongodb.net/?appName=Cluster0"

async def update_button_text():
    try:
        print(f"Connecting to MongoDB...")
        client = AsyncIOMotorClient(uri)
        db = client['portfolio_db']
        
        # Find the global settings doc
        settings = await db.settings.find_one({"type": "global"})
        
        if settings:
            print("Found global settings. Checking button text...")
            hero = settings.get('hero', {})
            current_text = hero.get('button1_text')
            
            print(f"Current Button 1 Text: '{current_text}'")
            
            # Update the text to "View CV"
            result = await db.settings.update_one(
                {"type": "global"},
                {"$set": {"hero.button1_text": "View CV"}}
            )
            
            if result.modified_count > 0:
                print("Successfully updated Button 1 text to 'View CV'!")
            else:
                print("Button 1 text was already 'View CV' or update failed.")
        else:
            print("No 'global' settings document found.")
            
    except Exception as e:
        print(f"Error during update: {e}")

if __name__ == "__main__":
    asyncio.run(update_button_text())
