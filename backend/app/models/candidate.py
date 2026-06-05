from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

class CandidateStatus(str, Enum):
    new = "New"
    screening = "Screening"
    interview = "Interview"
    offer = "Offer"
    hired = "Hired"
    rejected = "Rejected"

class CandidateCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    jobId: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = "Tech"
    designation: Optional[str] = None
    experience: Optional[float] = None
    ctcCurrent: Optional[str] = None
    ctcExpected: Optional[str] = None
    ctcUnit: Optional[str] = "LPA"
    noticePeriod: Optional[str] = None
    skills: List[str] = []
    score: Optional[int] = 70
    source: Optional[str] = "Manual"
    resumeUrl: Optional[str] = None
    notes: Optional[str] = None

class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    jobId: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    experience: Optional[float] = None
    ctcCurrent: Optional[str] = None
    ctcExpected: Optional[str] = None
    ctcUnit: Optional[str] = None
    noticePeriod: Optional[str] = None
    skills: Optional[List[str]] = None
    score: Optional[int] = None
    notes: Optional[str] = None
    hireDate: Optional[str] = None

class StageChange(BaseModel):
    new_status: str
    note: Optional[str] = None

class CandidateResponse(CandidateCreate):
    id: str
    status: CandidateStatus = CandidateStatus.new
    added_date: str
    hire_date: Optional[str] = None
    time_to_hire: Optional[int] = None
    recruiter_id: Optional[str] = None
    stage_history: List[dict] = []
