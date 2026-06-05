import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
import logging

logger = logging.getLogger(__name__)

TEMPLATES = {
    "interview_invite": {
        "subject": "Interview Invitation - {role} at {company}",
        "body": "Dear {candidate_name},\n\nWe are pleased to invite you for an interview for the position of {role} at {company}.\n\nRound: {round}\nDate and Time: {datetime}\nInterviewer: {interviewer}\n\nPlease confirm your availability by replying to this email.\n\nBest regards,\n{recruiter_name}\n{company}"
    },
    "offer_letter": {
        "subject": "Offer Letter - {role} at {company}",
        "body": "Dear {candidate_name},\n\nWe are delighted to extend an offer for the position of {role} at {company}.\n\nCTC: {ctc} LPA\nStart Date: {start_date}\n\nPlease sign and return within 3 working days.\n\nCongratulations and welcome aboard!\n\nBest regards,\n{recruiter_name}"
    },
    "rejection": {
        "subject": "Application Update - {role} at {company}",
        "body": "Dear {candidate_name},\n\nThank you for your interest in the {role} position at {company}.\n\nAfter careful consideration, we have decided to move forward with another candidate.\n\nWe wish you the very best in your career.\n\nRegards,\n{recruiter_name}\n{company}"
    }
}

async def send_email(to: str, subject: str, body: str, cc: str = None):
    if not settings.smtp_host:
        logger.warning("SMTP not configured - email not sent")
        return {"status": "skipped", "reason": "SMTP not configured"}
    msg = MIMEMultipart()
    msg["From"] = settings.smtp_user
    msg["To"] = to
    msg["Subject"] = subject
    if cc:
        msg["Cc"] = cc
    msg.attach(MIMEText(body, "plain"))
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_pass)
            recipients = [to] + ([cc] if cc else [])
            server.sendmail(settings.smtp_user, recipients, msg.as_string())
        return {"status": "sent"}
    except Exception as e:
        logger.error(f"Email failed: {e}")
        return {"status": "failed", "error": str(e)}
