from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from app.database import get_db
from app.models.candidate import CandidateCreate, CandidateUpdate, StageChange
from app.middleware.rbac import admin_only, any_authenticated, get_current_user
from app.services.resume_service import parse_resume
from app.services.score_service import calculate_score
from bson import ObjectId
from datetime import date, datetime
import aiofiles, os, time
from app.config import settings

router = APIRouter()

def fmt(c: dict) -> dict:
    c["id"] = str(c.pop("_id"))
    return c

@router.get("/")
async def list_candidates(
    job_id: str = Query(None),
    status: str = Query(None),
    current_user: dict = Depends(any_authenticated)
):
    db = get_db()
    query = {}
    if job_id: query["jobId"] = job_id
    if status: query["status"] = status
    if current_user["role"] == "recruiter":
        query["recruiterId"] = current_user["id"]
    candidates = await db.candidates.find(query).sort("added", -1).to_list(1000)
    return [fmt(c) for c in candidates]

@router.post("/")
async def create_candidate(candidate: CandidateCreate, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    doc = candidate.dict()
    doc["status"] = "New"
    doc["addedDate"] = str(date.today())
    doc["added"] = time.time() * 1000
    doc["recruiterId"] = current_user["id"]
    doc["recruiterName"] = current_user["name"]
    doc["stageHistory"] = [{"status": "New", "date": str(date.today()), "by": current_user["name"]}]
    # Score based on job fit (if linked) or profile completeness
    job = None
    if doc.get("jobId"):
        try:
            job = await db.jobs.find_one({"_id": ObjectId(doc["jobId"])})
        except Exception:
            pass
    doc["score"] = calculate_score(doc, job)
    result = await db.candidates.insert_one(doc)
    doc.pop("_id", None)
    doc["id"] = str(result.inserted_id)
    return doc

@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_id: str = Form(""),
    current_user: dict = Depends(any_authenticated)
):
    allowed = {".pdf", ".docx", ".txt"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(400, "Only PDF, DOCX, and TXT allowed")
    filename = f"{ObjectId()}_{file.filename}"
    filepath = os.path.join(settings.upload_dir, filename)
    os.makedirs(settings.upload_dir, exist_ok=True)
    async with aiofiles.open(filepath, "wb") as f:
        await f.write(await file.read())
    parsed = await parse_resume(filepath, ext)
    parsed["resumeUrl"] = f"/uploads/{filename}"
    parsed["jobId"] = job_id
    return parsed

@router.get("/{candidate_id}")
async def get_candidate(candidate_id: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    c = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not c: raise HTTPException(404, "Not found")
    return fmt(c)

@router.put("/{candidate_id}")
async def update_candidate(candidate_id: str, data: CandidateUpdate, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    # Recalculate score whenever profile fields change
    existing = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if existing:
        merged = {**existing, **update_data}
        job = None
        job_id = merged.get("jobId")
        if job_id:
            try:
                job = await db.jobs.find_one({"_id": ObjectId(job_id)})
            except Exception:
                pass
        update_data["score"] = calculate_score(merged, job)
    await db.candidates.update_one({"_id": ObjectId(candidate_id)}, {"$set": update_data})
    return {"message": "Updated", "score": update_data.get("score")}

@router.patch("/{candidate_id}/stage")
async def change_stage(candidate_id: str, body: StageChange, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    today = str(date.today())
    update = {"status": body.new_status}
    if body.new_status == "Hired":
        update["hireDate"] = today
        c = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
        if c and c.get("addedDate"):
            added = datetime.strptime(c["addedDate"], "%Y-%m-%d")
            hired = datetime.strptime(today, "%Y-%m-%d")
            update["timeToHire"] = (hired - added).days
    history_entry = {"status": body.new_status, "date": today, "by": current_user["name"]}
    if body.note: history_entry["note"] = body.note
    await db.candidates.update_one(
        {"_id": ObjectId(candidate_id)},
        {"$set": update, "$push": {"stageHistory": history_entry}}
    )
    return {"message": f"Moved to {body.new_status}"}

@router.patch("/{candidate_id}/hiredate")
async def set_hire_date(candidate_id: str, hire_date: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    c = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not c: raise HTTPException(404, "Not found")
    update = {"hireDate": hire_date}
    if c.get("addedDate"):
        added = datetime.strptime(c["addedDate"], "%Y-%m-%d")
        hired = datetime.strptime(hire_date, "%Y-%m-%d")
        update["timeToHire"] = (hired - added).days
    await db.candidates.update_one({"_id": ObjectId(candidate_id)}, {"$set": update})
    if c.get("jobId"):
        await get_db().jobs.update_one({"_id": ObjectId(c["jobId"])}, {"$set": {"hireDate": hire_date}})
    return {"message": "Hire date saved"}

@router.patch("/{candidate_id}/notes")
async def save_notes(candidate_id: str, notes: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    await db.candidates.update_one({"_id": ObjectId(candidate_id)}, {"$set": {"notes": notes}})
    return {"message": "Notes saved"}

@router.patch("/{candidate_id}/linkjob")
async def link_job(candidate_id: str, job_id: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    c = await db.candidates.find_one({"_id": ObjectId(candidate_id)})
    if not c:
        raise HTTPException(404, "Candidate not found")
    update: dict = {"jobId": job_id or None}
    # Recalculate score against new job (or completeness if unlinked)
    job = None
    if job_id:
        try:
            job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        except Exception:
            pass
    update["score"] = calculate_score(c, job)
    await db.candidates.update_one({"_id": ObjectId(candidate_id)}, {"$set": update})
    return {"message": "Job linked", "score": update["score"]}

@router.delete("/{candidate_id}")
async def delete_candidate(candidate_id: str, current_user: dict = Depends(admin_only)):
    db = get_db()
    await db.candidates.delete_one({"_id": ObjectId(candidate_id)})
    await db.interviews.delete_many({"candidateId": candidate_id})
    return {"message": "Deleted"}