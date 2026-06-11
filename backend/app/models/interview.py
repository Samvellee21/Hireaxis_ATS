from pydantic import BaseModel
from typing import Optional
from enum import Enum

class InterviewRound(str, Enum):
    hr_screening = "HR Screening"
    technical_1 = "Technical 1"
    technical_2 = "Technical 2"
    managerial = "Managerial"
    final = "Final"

class InterviewStatus(str, Enum):
    scheduled = "Scheduled"
    completed = "Completed"
    cancelled = "Cancelled"
    no_show = "No Show"


class InterviewCreate(BaseModel):
    candidateId: str
    jobId: Optional[str] = None
    roundName: str
    interviewer: str
    date: str
    status: str = "Scheduled"
    notes: Optional[str] = None

class InterviewFeedback(BaseModel):
    rating: int
    feedback: str
    recommendation: str
    status: Optional[str] = "Completed"

class InterviewResponse(InterviewCreate):
    id: str
    status: InterviewStatus = InterviewStatus.scheduled
    rating: Optional[int] = None
    feedback: Optional[str] = None
    recommendation: Optional[str] = None
    created_at: str
