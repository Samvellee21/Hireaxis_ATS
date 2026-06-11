from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db: AsyncIOMotorDatabase = None

db_instance = Database()

async def connect_db():
    logger.info("Connecting to MongoDB...")
    db_instance.client = AsyncIOMotorClient(settings.mongodb_url)
    db_instance.db = db_instance.client[settings.database_name]
    await db_instance.db.jobs.create_index("status")
    await db_instance.db.jobs.create_index("department")
    await db_instance.db.candidates.create_index("job_id")
    await db_instance.db.candidates.create_index("status")
    await db_instance.db.users.create_index("email", unique=True)
    logger.info(f"Connected to database: {settings.database_name}")

async def close_db():
    if db_instance.client:
        db_instance.client.close()
        logger.info("MongoDB connection closed")

def get_db() -> AsyncIOMotorDatabase:
    return db_instance.db
