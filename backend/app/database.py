from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client: AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DB_NAME]
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.checkins.create_index([("user_id", 1), ("date", -1)])
    await db.streaks.create_index("user_id", unique=True)
    await db.challenges.create_index([("user_id", 1), ("status", 1)])
    await db.workout_logs.create_index([("user_id", 1), ("logged_at", -1)])
    await db.workout_logs.create_index([("user_id", 1), ("plan_id", 1), ("day_id", 1), ("logged_at", -1)])
    await db.rest_days.create_index([("user_id", 1), ("date", 1)], unique=True)
    await db.rest_days.create_index([("user_id", 1), ("week", 1)])
    print(f"Connected to MongoDB: {settings.DB_NAME}")


async def close_db():
    global client
    if client:
        client.close()
        print("Disconnected from MongoDB")


def get_db():
    return db
