from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.models.interview import InterviewCreate, InterviewFeedback
from app.middleware.rbac import any_authenticated, get_current_user
from bson import ObjectId
from datetime import date
import time

router = APIRouter()

def fmt(i): i["id"] = str(i.pop("_id")); return i

@router.get("/")
async def list_interviews(candidate_id: str = None, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    query = {}
    if candidate_id: query["candidateId"] = candidate_id
    interviews = await db.interviews.find(query).sort("date", -1).to_list(500)
    return [fmt(i) for i in interviews]

@router.post("/")
async def schedule_interview(data: InterviewCreate, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    doc = data.dict()
    doc["addedBy"] = current_user["id"]
    doc["addedAt"] = time.time() * 1000
    result = await db.interviews.insert_one(doc)
    doc.pop("_id", None)
    doc["id"] = str(result.inserted_id)
    return doc

@router.patch("/{interview_id}/feedback")
async def submit_feedback(interview_id: str, feedback: InterviewFeedback, current_user: dict = Depends(any_authenticated)):
    if not 1 <= feedback.rating <= 5:
        raise HTTPException(400, "Rating 1-5 only")
    db = get_db()
    await db.interviews.update_one(
        {"_id": ObjectId(interview_id)},
        {"$set": {
            "status": feedback.status or "Completed",
            "rating": feedback.rating,
            "feedback": feedback.feedback,
            "recommendation": feedback.recommendation,
            "reviewedBy": current_user["name"]
        }}
    )
    return {"message": "Feedback saved"}

@router.delete("/{interview_id}")
async def delete_interview(interview_id: str, current_user: dict = Depends(any_authenticated)):
    db = get_db()
    await db.interviews.delete_one({"_id": ObjectId(interview_id)})
    return {"message": "Deleted"}