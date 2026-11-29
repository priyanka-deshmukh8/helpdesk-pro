import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Check, MessageSquare, Send, UserRound } from "lucide-react";
import { addComment, getTicket, listComments, updateTicketStatus } from "../lib/api";
import type { TicketStatus } from "../types";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function TicketDetailPage() {
  const { id } = useParams();
  const ticketId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [comment, setComment] = useState("");
  const [visibility, setVisibility] = useState<"public" | "internal">("public");
  const ticketQuery = useQuery({ queryKey: ["ticket", ticketId], queryFn: () => getTicket(ticketId), enabled: Number.isInteger(ticketId) && ticketId > 0 });
  const commentsQuery = useQuery({ queryKey: ["comments", ticketId], queryFn: () => listComments(ticketId), enabled: Number.isInteger(ticketId) && ticketId > 0 });
  const statusMutation = useMutation({ mutationFn: (status: TicketStatus) => updateTicketStatus(ticketId, status), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["ticket", ticketId] }); await qc.invalidateQueries({ queryKey: ["tickets"] }); } });
  const commentMutation = useMutation({ mutationFn: () => addComment(ticketId, comment, visibility), onSuccess: async () => { setComment(""); await qc.invalidateQueries({ queryKey: ["comments", ticketId] }); } });

  if (ticketQuery.isLoading) return <div className="page-content"><div className="loading-state">Loading ticket…</div></div>;
  if (ticketQuery.isError || !ticketQuery.data) return <div className="page-content"><Link className="back-link" to="/tickets"><ArrowLeft size={16} /> Back to tickets</Link><div className="error-banner page-error">{(ticketQuery.error as Error)?.message || "Ticket not found."}</div></div>;
  const ticket = ticketQuery.data;

  function submitComment(e: FormEvent) {
    e.preventDefault();
    if (comment.trim()) commentMutation.mutate();
  }

  return <div className="page-content detail-page">
    <Link className="back-link" to="/tickets"><ArrowLeft size={16} /> Back to tickets</Link>
    <div className="detail-heading"><div><div className="breadcrumb">Tickets <span>/</span> #{ticket.id.toString().padStart(4, "0")}</div><h1>{ticket.title}</h1><p>Created {formatDate(ticket.created_at)}</p></div><StatusBadge status={ticket.status} /></div>
    <div className="detail-layout">
      <div className="detail-main">
        <section className="content-panel description-panel"><div className="panel-heading"><div><h2>Description</h2><p>Ticket #{ticket.id.toString().padStart(4, "0")}</p></div><PriorityBadge priority={ticket.priority} /></div><p className="ticket-full-description">{ticket.description}</p><div className="detail-meta"><span><CalendarDays size={15} /> Updated {formatDate(ticket.updated_at)}</span><span><UserRound size={15} /> Created by user {ticket.created_by_id}</span></div></section>
        <section className="content-panel conversation-panel"><div className="panel-heading"><div><h2>Conversation</h2><p>Comments and internal notes for this ticket</p></div><span className="panel-icon"><MessageSquare size={18} /></span></div>
          {commentsQuery.isError && <div className="error-banner">{(commentsQuery.error as Error).message}</div>}
          <div className="comment-list">{commentsQuery.isLoading ? <div className="loading-state">Loading conversation…</div> : !commentsQuery.data?.length ? <div className="conversation-empty"><MessageSquare size={21} /><span>No comments yet. Start the conversation below.</span></div> : commentsQuery.data.map(item => <article className={`comment-card ${item.visibility === "internal" ? "internal-comment" : ""}`} key={item.id}><div className="comment-avatar">{item.author_id}</div><div className="comment-content"><div className="comment-meta"><strong>User {item.author_id}</strong>{item.visibility === "internal" && <span className="internal-label">Internal note</span>}<time>{formatDate(item.created_at)}</time></div><p>{item.body}</p></div></article>)}</div>
          <form className="comment-form" onSubmit={submitComment}>{commentMutation.isError && <div className="error-banner">{(commentMutation.error as Error).message}</div>}<label className="field-label">Add a reply<textarea rows={3} value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a helpful response..." required maxLength={5000} /></label><div className="comment-form-footer"><select aria-label="Comment visibility" value={visibility} onChange={e => setVisibility(e.target.value as "public" | "internal")}><option value="public">Public reply</option><option value="internal">Internal note</option></select><button className="primary-button" disabled={commentMutation.isPending || !comment.trim()}>{commentMutation.isPending ? "Sending..." : "Send reply"}<Send size={15} /></button></div></form>
        </section>
      </div>
      <aside className="detail-sidebar"><section className="content-panel properties-panel"><div className="panel-heading"><div><h2>Ticket properties</h2><p>Manage this request</p></div></div><label className="field-label">Status<select value={ticket.status} disabled={statusMutation.isPending} onChange={e => statusMutation.mutate(e.target.value as TicketStatus)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>{statusMutation.isError && <div className="error-banner">{(statusMutation.error as Error).message}</div>}{statusMutation.isSuccess && <div className="success-note"><Check size={14} /> Status updated</div>}<div className="property-row"><span>Priority</span><PriorityBadge priority={ticket.priority} /></div><div className="property-row"><span>Assignee</span><strong>{ticket.assigned_to_id ? `User ${ticket.assigned_to_id}` : "Unassigned"}</strong></div><div className="property-row"><span>Requester</span><strong>User {ticket.created_by_id}</strong></div><div className="property-row"><span>Ticket ID</span><strong>#{ticket.id.toString().padStart(4, "0")}</strong></div></section><section className="help-card"><div className="help-card-icon"><MessageSquare size={18} /></div><strong>Keep the conversation going</strong><p>Clear, timely updates help your team resolve requests faster.</p></section></aside>
    </div>
  </div>;
}