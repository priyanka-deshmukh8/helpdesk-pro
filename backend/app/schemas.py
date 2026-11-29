from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class RegisterRequest(BaseModel):
    tenant_name: str = Field(min_length=2, max_length=120)
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)

class LoginRequest(BaseModel):
    tenant_name: str
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: int
    tenant_id: int
    email: EmailStr
    full_name: str
    role: str
    model_config = ConfigDict(from_attributes=True)

class TicketCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=1, max_length=10000)
    priority: str = Field(default="normal", pattern="^(low|normal|high|urgent)$")

class TicketResponse(BaseModel):
    id: int
    title: str
    description: str
    status: str
    priority: str
    created_by_id: int
    assigned_to_id: int | None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class StatusUpdate(BaseModel):
    status: str = Field(pattern="^(open|in_progress|resolved|closed)$")

class AssignRequest(BaseModel):
    assigned_to_id: int | None

class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=5000)
    visibility: str = Field(default="public", pattern="^(public|internal)$")

class CommentResponse(BaseModel):
    id: int
    ticket_id: int
    author_id: int
    body: str
    visibility: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
