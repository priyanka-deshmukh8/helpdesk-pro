from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user, require_roles
from app.models import AuditEvent, Comment, Ticket, User
from app.schemas import AssignRequest, CommentCreate, CommentResponse, StatusUpdate, TicketCreate, TicketResponse

router = APIRouter(prefix="/tickets", tags=["tickets"])

def tenant_ticket(db: Session, ticket_id: int, tenant_id: int) -> Ticket:
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id, Ticket.tenant_id == tenant_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket

@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket(payload: TicketCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    ticket = Ticket(tenant_id=user.tenant_id, created_by_id=user.id, title=payload.title, description=payload.description, priority=payload.priority)
    db.add(ticket)
    db.flush()
    db.add(AuditEvent(tenant_id=user.tenant_id, ticket_id=ticket.id, actor_id=user.id, action="ticket.created", details="Ticket created"))
    db.commit()
    db.refresh(ticket)
    return ticket

@router.get("", response_model=list[TicketResponse])
def list_tickets(status_filter: str | None = Query(default=None, alias="status"), limit: int = Query(default=20, ge=1, le=100), offset: int = Query(default=0, ge=0), db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = db.query(Ticket).filter(Ticket.tenant_id == user.tenant_id)
    if status_filter:
        if status_filter not in {"open", "in_progress", "resolved", "closed"}:
            raise HTTPException(status_code=422, detail="Invalid status filter")
        query = query.filter(Ticket.status == status_filter)
    return query.order_by(Ticket.created_at.desc()).offset(offset).limit(limit).all()

@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(ticket_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return tenant_ticket(db, ticket_id, user.tenant_id)

@router.patch("/{ticket_id}/status", response_model=TicketResponse)
def update_status(ticket_id: int, payload: StatusUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    ticket = tenant_ticket(db, ticket_id, user.tenant_id)
    previous = ticket.status
    ticket.status = payload.status
    db.add(AuditEvent(tenant_id=user.tenant_id, ticket_id=ticket.id, actor_id=user.id, action="ticket.status_changed", details=f"{previous} -> {payload.status}"))
    db.commit()
    db.refresh(ticket)
    return ticket

@router.patch("/{ticket_id}/assignee", response_model=TicketResponse)
def assign_ticket(ticket_id: int, payload: AssignRequest, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    ticket = tenant_ticket(db, ticket_id, user.tenant_id)
    if payload.assigned_to_id is not None:
        assignee = db.query(User).filter(User.id == payload.assigned_to_id, User.tenant_id == user.tenant_id).first()
        if not assignee:
            raise HTTPException(status_code=404, detail="Assignee not found in this tenant")
    ticket.assigned_to_id = payload.assigned_to_id
    db.add(AuditEvent(tenant_id=user.tenant_id, ticket_id=ticket.id, actor_id=user.id, action="ticket.assigned", details=f"assigned_to_id={payload.assigned_to_id}"))
    db.commit()
    db.refresh(ticket)
    return ticket

@router.post("/{ticket_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def add_comment(ticket_id: int, payload: CommentCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    tenant_ticket(db, ticket_id, user.tenant_id)
    if payload.visibility == "internal" and user.role not in {"admin", "agent"}:
        raise HTTPException(status_code=403, detail="Only agents and admins can add internal notes")
    comment = Comment(tenant_id=user.tenant_id, ticket_id=ticket_id, author_id=user.id, body=payload.body, visibility=payload.visibility)
    db.add(comment)
    db.add(AuditEvent(tenant_id=user.tenant_id, ticket_id=ticket_id, actor_id=user.id, action="ticket.comment_added", details=f"visibility={payload.visibility}"))
    db.commit()
    db.refresh(comment)
    return comment

@router.get("/{ticket_id}/comments", response_model=list[CommentResponse])
def list_comments(ticket_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    tenant_ticket(db, ticket_id, user.tenant_id)
    query = db.query(Comment).filter(Comment.tenant_id == user.tenant_id, Comment.ticket_id == ticket_id)
    if user.role not in {"admin", "agent"}:
        query = query.filter(Comment.visibility == "public")
    return query.order_by(Comment.created_at.asc()).all()
