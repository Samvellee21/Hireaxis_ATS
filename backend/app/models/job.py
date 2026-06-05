from pydantic import BaseModel
from typing import Optional, List
from enum import Enum
  
class JobStatus(str, Enum):
    open = "Open"
    closed = "Closed"
    reopened = "Reopened"

class PositionType(str, Enum):
    new_hire = "New"
    replacement = "Replacement"

class StatusHistory(BaseModel):
    status: str
    date: str
    by: str

class JobCreate(BaseModel):
    title: str
    company: str = "Spritle Software"
    department: str
    hiringManager: Optional[str] = None
    positionType: str = "New"
    openings: int = 1
    replacingEmployee: Optional[str] = None
    experience: Optional[float] = None
    ctcBudget: Optional[str] = None
    skills: List[str] = []
    description: Optional[str] = None
    naukriUrl: Optional[str] = None
    naukriJobId: Optional[str] = None
    recruiterIds: List[str] = []

    
class JobUpdate(BaseModel):
    title: Optional[str] = None
    company: Optional[str] = None
    department: Optional[str] = None
    hiringManager: Optional[str] = None
    positionType: Optional[str] = None
    openings: Optional[int] = None
    replacingEmployee: Optional[str] = None
    experience: Optional[float] = None
    ctcBudget: Optional[str] = None
    skills: Optional[List[str]] = None
    description: Optional[str] = None
    naukriUrl: Optional[str] = None
    recruiterIds: Optional[List[str]] = None

class JobStatusChange(BaseModel):
    new_status: str

class JobResponse(JobCreate):
    id: str
    status: JobStatus = JobStatus.open
    open_date: str
    close_date: Optional[str] = None
    reopen_date: Optional[str] = None
    status_history: List[StatusHistory] = []
    candidate_count: int = 0
