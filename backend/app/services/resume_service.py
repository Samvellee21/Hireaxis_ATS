import re
import os

async def parse_resume(filepath: str, ext: str) -> dict:
    text = ""
    if ext == ".pdf":
        import fitz
        doc = fitz.open(filepath)
        text = "\n".join(page.get_text() for page in doc)
    elif ext == ".docx":
        from docx import Document
        doc = Document(filepath)
        text = "\n".join(p.text for p in doc.paragraphs)
    elif ext == ".txt":
        with open(filepath, "r", errors="ignore") as f:
            text = f.read()
    return extract_fields(text)

def extract_fields(text: str) -> dict:
    result = {}
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}", text)
    if email_match:
        result["email"] = email_match.group()
    phone_match = re.search(r"(\+91[-\s]?)?[6-9]\d{9}", text.replace(" ", ""))
    if phone_match:
        result["phone"] = phone_match.group()
    exp_match = re.search(r"(\d+\.?\d*)\s*(?:\+\s*)?(?:years?|yrs?)[\s\w]*experience", text, re.I)
    if exp_match:
        result["experience"] = float(exp_match.group(1))
    notice_match = re.search(r"(\d+)\s*(?:days?|months?)\s*notice", text, re.I)
    if notice_match:
        val = int(notice_match.group(1))
        if "month" in notice_match.group().lower():
            val *= 30
        result["notice_period"] = val
    tech_skills = [
        "Python","JavaScript","TypeScript","React","Angular","Vue","Node.js",
        "FastAPI","Django","Flask","Java","Spring","C#",".NET","Go","Rust",
        "SQL","MongoDB","PostgreSQL","MySQL","Redis","Docker","Kubernetes",
        "AWS","Azure","GCP","Git","Linux","HTML","CSS","REST","GraphQL"
    ]
    found = [s for s in tech_skills if re.search(rf"\b{re.escape(s)}\b", text, re.I)]
    if found:
        result["skills"] = found
    lines = [l.strip() for l in text.strip().split("\n") if l.strip()]
    if lines:
        first_line = lines[0]
        if len(first_line.split()) <= 5 and "@" not in first_line:
            result["name"] = first_line
    return result
