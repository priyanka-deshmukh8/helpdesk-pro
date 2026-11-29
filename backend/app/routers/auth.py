from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Tenant, User
from app.schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse
from app.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    tenant_name = payload.tenant_name.strip()
    email = payload.email.lower()
    if db.query(Tenant).filter(Tenant.name == tenant_name).first():
        raise HTTPException(status_code=409, detail="Tenant name is already registered")
    tenant = Tenant(name=tenant_name)
    db.add(tenant)
    db.flush()
    user = User(tenant_id=tenant.id, email=email, full_name=payload.full_name.strip(), password_hash=hash_password(payload.password), role="admin")
    db.add(user)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=409, detail="Could not create tenant and user")
    db.refresh(user)
    return user

@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    tenant = db.query(Tenant).filter(Tenant.name == payload.tenant_name.strip()).first()
    user = db.query(User).filter(User.tenant_id == tenant.id, User.email == payload.email.lower()).first() if tenant else None
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid tenant, email, or password", headers={"WWW-Authenticate": "Bearer"})
    return TokenResponse(access_token=create_access_token(user.id, user.tenant_id, user.role))
