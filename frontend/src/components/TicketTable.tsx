import { ArrowUpRight, Inbox } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Ticket } from "../types";
import { PriorityBadge, StatusBadge } from "./StatusBadge";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export default function TicketTable({ tickets }: { tickets: Ticket[] }) {
  const navigate = useNavigate();
  if (!tickets.length) return <div className="empty-state"><div className="empty-icon"><Inbox size={23} /></div><strong>No tickets found</strong><p>Try changing your filters or create a new ticket.</p></div>;
  return <div className="table-scroll"><table className="ticket-table">
    <thead><tr><th>Ticket</th><th>Status</th><th>Priority</th><th>Requester</th><th>Created</th><th /></tr></thead>
    <tbody>{tickets.map(ticket => <tr key={ticket.id} onClick={() => navigate(`/tickets/${ticket.id}`)} tabIndex={0} onKeyDown={e => e.key === "Enter" && navigate(`/tickets/${ticket.id}`)}>
      <td><div className="ticket-title-cell"><span className="ticket-number">#{ticket.id.toString().padStart(4, "0")}</span><strong>{ticket.title}</strong><span className="ticket-description">{ticket.description}</span></div></td>
      <td><StatusBadge status={ticket.status} /></td>
      <td><PriorityBadge priority={ticket.priority} /></td>
      <td><div className="requester-cell"><span className="mini-avatar">U{ticket.created_by_id}</span><span>User {ticket.created_by_id}</span></div></td>
      <td className="date-cell">{formatDate(ticket.created_at)}</td>
      <td><button className="row-arrow" aria-label={`Open ticket ${ticket.id}`} onClick={e => { e.stopPropagation(); navigate(`/tickets/${ticket.id}`); }}><ArrowUpRight size={17} /></button></td>
    </tr>)}</tbody>
  </table></div>;
}