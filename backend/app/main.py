from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import secrets
from typing import Optional
import jwt
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr

SECRET_KEY = "safesite-ai-super-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

app = FastAPI(title="Safe-Site AI Backend")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
# Lets the frontend dev server call this API from the browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads"))
ALLOWED_VIDEO_TYPES = {".mp4", ".avi", ".mov", ".mkv"}
MAX_VIDEO_BYTES = 500 * 1024 * 1024

# In-memory stores (ready for Sprint 2 tests)
users_db: dict[str, dict] = {}
reset_tokens_db: dict[str, dict] = {}
videos_db: dict[str, dict] = {}


class UserRegister(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None or email not in users_db:
            raise credentials_exception
        return users_db[email]
    except jwt.PyJWTError:
        raise credentials_exception


# --- US-05: Reusable Role Check ---
def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user

    return role_checker


@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register(user: UserRegister):
    if user.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    users_db[user.email] = {
        "email": user.email,
        "hashed_password": pwd_context.hash(user.password),
        "role": "worker",
    }
    return {"email": user.email, "role": "worker"}


@app.post("/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = users_db.get(form_data.username)
    if not user or not pwd_context.verify(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    token = create_access_token(
        data={"sub": user["email"], "role": user["role"]},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    return {"access_token": token, "token_type": "bearer"}


# --- Protected Routes (US-05) ---
@app.get("/sites")
def list_sites(current_user: dict = Depends(get_current_user)):
    return {"sites": ["Site Alpha", "Site Beta"], "user": current_user["email"]}


@app.delete("/sites/{site_id}", dependencies=[Depends(require_role(["admin"]))])
def delete_site(site_id: int):
    return {"message": f"Site {site_id} deleted"}


# --- US-03: Password Recovery ---
@app.post("/auth/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    if payload.email in users_db:
        token = secrets.token_urlsafe(32)
        reset_tokens_db[token] = {
            "email": payload.email,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=15),
            "used": False,
        }
    # Identical response for known and unknown emails
    return {"message": "If an account with that email exists, a password reset link has been sent."}


@app.post("/auth/reset-password")
def reset_password(payload: ResetPasswordRequest):
    record = reset_tokens_db.get(payload.token)
    if not record or record["used"] or record["expires_at"] < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    user = users_db.get(record["email"])
    if not user:
        raise HTTPException(status_code=400, detail="Invalid reset token")

    user["hashed_password"] = pwd_context.hash(payload.new_password)
    record["used"] = True
    return {"message": "Password has been reset successfully"}


# --- US-10: Video Upload ---
@app.post("/videos", status_code=status.HTTP_201_CREATED)
def upload_video(
    site_id: int = Form(...),
    file: UploadFile = File(...),
    current_user: dict = Depends(require_role(["admin"])),
):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_VIDEO_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported video type")

    video_id = secrets.token_hex(8)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    path = UPLOAD_DIR / f"{video_id}{suffix}"  # never trust the client's filename
    size = 0
    with path.open("wb") as out:
        while chunk := file.file.read(1024 * 1024):
            size += len(chunk)
            if size > MAX_VIDEO_BYTES:
                break
            out.write(chunk)
    if size == 0 or size > MAX_VIDEO_BYTES:
        path.unlink()
        if size == 0:
            raise HTTPException(status_code=400, detail="File is empty")
        raise HTTPException(status_code=413, detail="Video is too large")

    videos_db[video_id] = {
        "id": video_id,
        "site_id": site_id,
        "uploaded_by": current_user["email"],
        "status": "queued",
    }
    return videos_db[video_id]


# --- US-12: Processing Status ---
@app.get("/videos/{video_id}/status")
def video_status(video_id: str, current_user: dict = Depends(get_current_user)):
    video = videos_db.get(video_id)
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    return {"id": video_id, "status": video["status"]}


# Development only: create one admin from environment variables
if os.getenv("ADMIN_EMAIL") and os.getenv("ADMIN_PASSWORD"):
    users_db[os.environ["ADMIN_EMAIL"]] = {
        "email": os.environ["ADMIN_EMAIL"],
        "hashed_password": pwd_context.hash(os.environ["ADMIN_PASSWORD"]),
        "role": "admin",
    }
