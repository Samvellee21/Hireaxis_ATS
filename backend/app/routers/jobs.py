from fastapi import APIRouter, Depends, HTTPException, Query
from app.database import get_db
from app.models.job import JobCreate, JobUpdate, JobStatusChange
from app.middleware.rbac import admin_only, any_authenticated, get_current_user
from bson import ObjectId
from datetime import date

router = APIRouter()

def fmt(j: dict) -> dict:
    j["id"] = str(j.pop("_id"))
    return j

@router.get("/")
async def list_jobs(
    status: str = Query(None),
    department: str = Query(None),
    current_user: dict = Depends(any_authenticated)
):
    db = get_db()
    query = {}
    if status: query["status"] = status
    if department: query["department"] = department
    if current_user["role"] == "recruiter":
        query["recruiterIds"] = current_user["id"]
    jobs = await db.jobs.find(query).sort("_id", -1).to_list(500)
    for j in jobs:
        j["candidateCount"] = await db.candidates.count_documents({"jobId": str(j["_id"])})
    return [fmt(j) for j in jobs]

@router.post("/")
async def create_job(job: JobCreate, current_user: dict = Depends(admin_only)):
    db = get_db()
    doc = job.dict()
    doc["status"] = "Open"
    doc["openDate"] = str(date.today())
    doc["closeDate"] = None
    doc["reopenDate"] = None
    doc["hireDate"] = None
    doc["statusHistory"] = [{"status": "Open", "date": str(date.today()), "by": current_user["name"]}]
    doc["added"] = __import__('time').time() * 1000
    result = await db.jobs.insert_one(doc)
    doc.pop("_id", None)
    doc["id"] = str(result.inserted_id)
    doc["candidateCount"] = 0
    return doc

@router.get("/{job_id}")
async def get_job(job_id: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    j = await db.jobs.find_one({"_id": ObjectId(job_id)})
    if not j: raise HTTPException(404, "Job not found")
    j["candidateCount"] = await db.candidates.count_documents({"jobId": job_id})
    return fmt(j)

@router.put("/{job_id}")
async def update_job(job_id: str, job: JobUpdate, current_user: dict = Depends(admin_only)):
    db = get_db()
    update_data = {k: v for k, v in job.dict().items() if v is not None}
    await db.jobs.update_one({"_id": ObjectId(job_id)}, {"$set": update_data})
    return {"message": "Job updated"}

@router.patch("/{job_id}/status")
async def change_job_status(job_id: str, body: JobStatusChange, current_user: dict = Depends(admin_only)):
    db = get_db()
    today = str(date.today())
    update = {"status": body.new_status}
    if body.new_status == "Closed": update["closeDate"] = today
    if body.new_status == "Reopened": update["reopenDate"] = today
    await db.jobs.update_one(
        {"_id": ObjectId(job_id)},
        {"$set": update, "$push": {"statusHistory": {"status": body.new_status, "date": today, "by": current_user["name"]}}}
    )
    return {"message": f"Status changed to {body.new_status}"}

@router.patch("/{job_id}/recruiters")
async def assign_recruiters(job_id: str, recruiter_ids: list[str], current_user: dict = Depends(admin_only)):
    db = get_db()
    await db.jobs.update_one({"_id": ObjectId(job_id)}, {"$set": {"recruiterIds": recruiter_ids}})
    return {"message": "Recruiters updated"}

@router.delete("/{job_id}")
async def delete_job(job_id: str, current_user: dict = Depends(admin_only)):
    db = get_db()
    await db.jobs.delete_one({"_id": ObjectId(job_id)})
    return {"message": "Deleted"}