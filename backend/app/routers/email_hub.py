from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.email_service import send_email, TEMPLATES
from app.middleware.rbac import any_authenticated
from app.database import get_db
from datetime import datetime

router = APIRouter()

class SendEmailRequest(BaseModel):
    to: str
    template: str
    placeholders: dict
    cc: Optional[str] = None
    candidate_id: Optional[str] = None

@router.get("/templates")
async def get_templates(current_user: dict = Depends(any_authenticated)):
    return {k: {"subject": v["subject"], "body": v["body"]} for k, v in TEMPLATES.items()}

@router.post("/send")
async def send_templated_email(data: SendEmailRequest, current_user: dict = Depends(any_authenticated)):
    template = TEMPLATES.get(data.template)
    if not template:
        raise HTTPException(400, f"Template not found: {data.template}")
    subject = template["subject"].format(**data.placeholders)
    body    = template["body"].format(**data.placeholders)
    result  = await send_email(data.to, subject, body, data.cc)
    db = get_db()
    await db.email_log.insert_one({
        "to": data.to, "template": data.template,
        "subject": subject, "status": result["status"],
        "sent_by": current_user["name"],
        "candidate_id": data.candidate_id,
        "timestamp": datetime.utcnow().isoformat()
    })
    return result

@router.get("/log")
async def get_email_log(current_user: dict = Depends(any_authenticated)):
    db = get_db()
    logs = await db.email_log.find().sort("timestamp", -1).limit(100).to_list(100)
    for l in logs: l["id"] = str(l.pop("_id"))
    return logs
