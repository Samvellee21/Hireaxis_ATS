import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from datetime import date
import time

MONGO_URL = "mongodb://localhost:27017"
DB_NAME = "hireaxis_ats"

def hash_pw(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

async def seed():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    await db.users.delete_many({})
    await db.jobs.delete_many({})
    await db.candidates.delete_many({})
    await db.interviews.delete_many({})
    await db.activity_log.delete_many({})

    admin_result = await db.users.insert_one({
        "name": "Admin User",
        "email": "admin@hireaxis.com",
        "password_hash": hash_pw("HireAxis@123"),
        "role": "admin",
        "active": True,
        "created": time.time() * 1000
    })
    admin_id = str(admin_result.inserted_id)

    rec_result = await db.users.insert_one({
        "name": "Priya Nair",
        "email": "recruiter@hireaxis.com",
        "password_hash": hash_pw("Recruiter@123"),
        "role": "recruiter",
        "active": True,
        "created": time.time() * 1000
    })
    rec_id = str(rec_result.inserted_id)

    from bson import ObjectId

    job1 = await db.jobs.insert_one({
        "title": "Senior React Developer",
        "company": "HireAxis",
        "department": "Tech",
        "hiringManager": "Rajan Kumar",
        "positionType": "New",
        "openings": 2,
        "status": "Open",
        "openDate": str(date.today()),
        "closeDate": None,
        "reopenDate": None,
        "hireDate": None,
        "skills": ["React", "TypeScript", "Node.js"],
        "experience": 4,
        "ctcBudget": "28",
        "description": "Building next-gen SaaS products.",
        "recruiterIds": [rec_id],
        "naukriUrl": None,
        "statusHistory": [{"status": "Open", "date": str(date.today()), "by": "Admin User"}],
        "added": time.time() * 1000
    })
    job1_id = str(job1.inserted_id)

    await db.candidates.insert_many([
        {
            "name": "Arjun Mehta",
            "email": "arjun@email.com",
            "phone": "+91 9876543210",
            "role": "Senior React Developer",
            "department": "Tech",
            "designation": "Frontend Lead",
            "experience": 5,
            "skills": ["React", "TypeScript", "Node.js"],
            "ctcCurrent": "18",
            "ctcExpected": "24",
            "ctcUnit": "LPA",
            "noticePeriod": "30",
            "jobId": job1_id,
            "status": "Interview",
            "score": 88,
            "source": "LinkedIn",
            "notes": "",
            "recruiterId": rec_id,
            "recruiterName": "Priya Nair",
            "addedDate": str(date.today()),
            "added": time.time() * 1000,
            "stageHistory": [{"status": "New", "date": str(date.today()), "by": "Priya Nair"}, {"status": "Interview", "date": str(date.today()), "by": "Priya Nair"}]
        }
    ])

    await db.activity_log.insert_one({
        "msg": "HireAxis ATS initialized by Admin",
        "user": "Admin User",
        "time": time.time() * 1000
    })

    client.close()
    print("Seed complete.")
    print("Admin:     admin@hireaxis.com     / HireAxis@123")
    print("Recruiter: recruiter@hireaxis.com / Recruiter@123")

asyncio.run(seed())
