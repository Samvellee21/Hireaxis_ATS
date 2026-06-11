from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.models.user import UserCreate, TokenResponse
from app.services.auth_service import hash_password, verify_password, create_access_token
from app.middleware.rbac import get_current_user, admin_only
import time


class PasswordResetBody(BaseModel):
    new_password: str

class SettingsUpdateBody(BaseModel):
    name: str
    email: str
    new_password: Optional[str] = None

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
async def login(form: OAuth2PasswordRequestForm = Depends()):
    db = get_db()
    user = await db.users.find_one({"email": form.username.lower()})
    if not user or not verify_password(form.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    if not user.get("active", True):
        raise HTTPException(status_code=403, detail="Account is deactivated")
    token = create_access_token({"sub": str(user["_id"]), "role": user["role"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user["role"],
        "name": user["name"],
        "user_id": str(user["_id"])
    }

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"id": current_user["id"], "name": current_user["name"], "email": current_user["email"], "role": current_user["role"]}

@router.post("/users", dependencies=[Depends(admin_only)])
async def create_user(user: UserCreate):
    db = get_db()
    if await db.users.find_one({"email": user.email.lower()}):
        raise HTTPException(400, "Email already registered")
    doc = user.dict()
    doc["email"] = doc["email"].lower()
    doc["password_hash"] = hash_password(doc.pop("password"))
    doc["active"] = True
    doc["created"] = time.time() * 1000
    result = await db.users.insert_one(doc)
    return {"id": str(result.inserted_id), "message": "User created"}

@router.get("/users")
async def list_users(current_user: dict = Depends(get_current_user)):
    db = get_db()
    users = await db.users.find({}, {"password_hash": 0}).to_list(200)
    for u in users:
        u["id"] = str(u.pop("_id"))
    return users

@router.patch("/users/{user_id}/toggle")
async def toggle_user(user_id: str, current_user: dict = Depends(admin_only)):
    from bson import ObjectId
    db = get_db()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user: raise HTTPException(404, "Not found")
    new_state = not user.get("active", True)
    await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"active": new_state}})
    return {"active": new_state}

@router.patch("/users/{user_id}/password")
async def reset_password(user_id: str, body: PasswordResetBody, current_user: dict = Depends(admin_only)):
    from bson import ObjectId
    if len(body.new_password) < 6: raise HTTPException(400, "Min 6 chars")
    db = get_db()
    await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"password_hash": hash_password(body.new_password)}})
    return {"message": "Password reset"}

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(admin_only)):
    from bson import ObjectId
    db = get_db()
    await db.users.delete_one({"_id": ObjectId(user_id)})
    return {"message": "Deleted"}

@router.patch("/me/settings")
async def save_settings(body: SettingsUpdateBody, current_user: dict = Depends(get_current_user)):
    from bson import ObjectId
    db = get_db()
    update = {"name": body.name, "email": body.email.lower()}
    if body.new_password and len(body.new_password) >= 6:
        update["password_hash"] = hash_password(body.new_password)
    await db.users.update_one({"_id": ObjectId(current_user["id"])}, {"$set": update})
    return {"message": "Settings saved", "name": body.name, "email": body.email}