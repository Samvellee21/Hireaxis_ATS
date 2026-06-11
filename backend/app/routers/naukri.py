from fastapi import APIRouter, Depends, UploadFile, File
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.middleware.rbac import admin_only, any_authenticated
from bson import ObjectId
from datetime import date
import csv, io, re

router = APIRouter()

class NaukriJob(BaseModel):
    title: str
    location: Optional[str] = None
    job_id: Optional[str] = None
    url: Optional[str] = None
    posted_date: Optional[str] = None
    linked_requisition_id: Optional[str] = None

@router.get("/jobs")
async def list_naukri_jobs(current_user: dict = Depends(any_authenticated)):
    db = get_db()
    jobs = await db.naukri_jobs.find().to_list(200)
    for j in jobs: j["id"] = str(j.pop("_id"))
    return jobs

@router.post("/jobs", dependencies=[Depends(admin_only)])
async def add_naukri_job(job: NaukriJob):
    db = get_db()
    doc = job.dict()
    doc["added_date"] = str(date.today())
    result = await db.naukri_jobs.insert_one(doc)
    doc.pop("_id", None)
    doc["id"] = str(result.inserted_id)
    return doc

@router.post("/import-csv")
async def import_naukri_csv(file: UploadFile = File(...), job_id: str = None, current_user: dict = Depends(any_authenticated)):
    content = await file.read()
    text = content.decode("utf-8-sig", errors="ignore")
    reader = csv.DictReader(io.StringIO(text))
    db = get_db()
    imported = 0
    for row in reader:
        def parse_num(s):
            m = re.search(r"(\d+\.?\d*)", str(s).replace(",", ""))
            return float(m.group(1)) if m else None
        doc = {
            "name": row.get("Candidate Name") or row.get("Name", "Unknown"),
            "email": row.get("Email ID") or row.get("Email", ""),
            "phone": row.get("Mobile") or row.get("Phone", ""),
            "experience": parse_num(row.get("Total Experience", "")),
            "current_ctc": parse_num(row.get("Current CTC", "")),
            "expected_ctc": parse_num(row.get("Expected CTC", "")),
            "skills": [s.strip() for s in (row.get("Key Skills", "") or "").split(",") if s.strip()],
            "job_id": job_id or "",
            "source": "Naukri",
            "status": "New",
            "added_date": str(date.today()),
            "recruiter_id": current_user["id"],
            "stage_history": [{"status": "New", "date": str(date.today()), "by": current_user["name"]}]
        }
        await db.candidates.insert_one(doc)
        imported += 1
    return {"imported": imported, "message": f"{imported} candidates imported from Naukri"}
