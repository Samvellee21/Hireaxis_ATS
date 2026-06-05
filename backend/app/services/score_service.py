"""
Candidate scoring — two modes:

  Job-fit score (0–100)  — used when candidate is linked to a job
    Skills match     50 pts  (matched / required × 50)
    Experience fit   25 pts  (meets min = full; partial = proportional)
    CTC in budget    15 pts  (under budget = 15; within 10% = 7)
    Notice period    10 pts  (immediate = 10; ≤30d = 8; ≤60d = 5; ≤90d = 2)

  Profile completeness (0–100) — used when no job is linked
    Skills           30 pts  (1+ = 10; 3+ = 20; 5+ = 30)
    Email            15 pts
    Phone            10 pts
    Experience > 0   15 pts
    Designation      10 pts
    Current CTC       5 pts
    Expected CTC      5 pts
    Notice period    10 pts
"""


def calculate_score(candidate: dict, job: dict | None) -> int:
    if job:
        return _fit_score(candidate, job)
    return _completeness_score(candidate)


def _fit_score(c: dict, j: dict) -> int:
    score = 0

    # ── Skills (50 pts) ──────────────────────────────────────────────────────
    c_skills = [s.lower().strip() for s in (c.get("skills") or []) if s]
    j_skills = [s.lower().strip() for s in (j.get("skills") or []) if s]

    if j_skills:
        matched = sum(
            1 for js in j_skills
            if any(js in cs or cs in js for cs in c_skills)
        )
        score += round(matched / len(j_skills) * 50)
    else:
        score += 25  # no skill requirements → neutral half-score

    # ── Experience (25 pts) ──────────────────────────────────────────────────
    try:
        c_exp = float(c.get("experience") or 0)
        j_exp = float(j.get("experience") or 0)
    except (TypeError, ValueError):
        c_exp = j_exp = 0

    if j_exp > 0:
        if c_exp >= j_exp:
            score += 25
        else:
            score += round(c_exp / j_exp * 25)
    else:
        score += 12  # no experience requirement → neutral

    # ── CTC within budget (15 pts) ───────────────────────────────────────────
    try:
        c_ctc = float(c.get("ctcExpected") or 0)
        j_ctc = float(j.get("ctcBudget") or 0)
    except (TypeError, ValueError):
        c_ctc = j_ctc = 0

    if j_ctc > 0 and c_ctc > 0:
        if c_ctc <= j_ctc:
            score += 15
        elif c_ctc <= j_ctc * 1.10:   # within 10% overshoot → partial
            score += 7
    elif j_ctc == 0:
        score += 7  # no budget set → neutral

    # ── Notice period (10 pts) ───────────────────────────────────────────────
    try:
        notice_days = int(str(c.get("noticePeriod") or "").split()[0])
    except (ValueError, IndexError):
        notice_days = None

    if notice_days is not None:
        if notice_days == 0:
            score += 10
        elif notice_days <= 30:
            score += 8
        elif notice_days <= 60:
            score += 5
        elif notice_days <= 90:
            score += 2

    return min(100, max(0, score))


def _completeness_score(c: dict) -> int:
    score = 0

    # Skills (30 pts)
    skills = [s for s in (c.get("skills") or []) if s]
    if len(skills) >= 5:
        score += 30
    elif len(skills) >= 3:
        score += 20
    elif len(skills) >= 1:
        score += 10

    # Contact info (25 pts)
    if c.get("email"):    score += 15
    if c.get("phone"):    score += 10

    # Professional info (25 pts)
    try:
        if float(c.get("experience") or 0) > 0: score += 15
    except (TypeError, ValueError):
        pass
    if c.get("designation"): score += 10

    # Compensation (10 pts)
    if c.get("ctcCurrent"):  score += 5
    if c.get("ctcExpected"): score += 5

    # Notice period (10 pts)
    if c.get("noticePeriod"): score += 10

    return min(100, max(0, score))
