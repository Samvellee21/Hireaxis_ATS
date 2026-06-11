from fastapi import APIRouter, Depends
from app.database import get_db
from app.middleware.rbac import admin_only, get_current_user

router = APIRouter()

@router.get("/")
async def get_dashboard(current_user: dict = Depends(admin_only)):
    db = get_db()
    statuses = ["New", "Screening", "Interview", "Offer", "Hired", "Rejected"]
    funnel = {}
    for s in statuses:
        funnel[s] = await db.candidates.count_documents({"status": s})

    total_jobs   = await db.jobs.count_documents({})
    open_jobs    = await db.jobs.count_documents({"status": "Open"})
    closed_jobs  = await db.jobs.count_documents({"status": "Closed"})
    total_cands  = await db.candidates.count_documents({})

    tth_pipeline = [
        {"$match": {"timeToHire": {"$exists": True, "$ne": None}}},
        {"$group": {"_id": None, "avg": {"$avg": "$timeToHire"}}}
    ]
    tth_result = await db.candidates.aggregate(tth_pipeline).to_list(1)
    avg_tth = round(tth_result[0]["avg"], 1) if tth_result else None

    recruiter_pipeline = [
        {"$group": {
            "_id": "$recruiterId",
            "name": {"$first": "$recruiterName"},
            "total": {"$sum": 1},
            "hired": {"$sum": {"$cond": [{"$in": ["$status", ["Hired", "Offer"]]}, 1, 0]}}
        }}
    ]
    recruiter_stats = await db.candidates.aggregate(recruiter_pipeline).to_list(50)
    for r in recruiter_stats:
        r["id"] = r.pop("_id")

    recent_candidates = await db.candidates.find().sort("added", -1).limit(5).to_list(5)
    for c in recent_candidates:
        c["id"] = str(c.pop("_id"))

    activity = await db.activity_log.find().sort("time", -1).limit(15).to_list(15)
    for a in activity:
        a["id"] = str(a.pop("_id"))

    return {
        "funnel": funnel,
        "jobs": {"total": total_jobs, "open": open_jobs, "closed": closed_jobs},
        "totalCandidates": total_cands,
        "avgTimeToHire": avg_tth,
        "recruiterPerformance": recruiter_stats,
        "recentCandidates": recent_candidates,
        "activity": activity
    }

@router.post("/activity")
async def log_activity(msg: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    import time
    await db.activity_log.insert_one({
        "msg": msg,
        "user": current_user["name"],
        "time": time.time() * 1000
    })
    return {"message": "Logged"}