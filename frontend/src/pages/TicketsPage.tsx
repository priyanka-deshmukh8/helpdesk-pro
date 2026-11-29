import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { createTicket, listTickets } from "../lib/api";
import type { TicketPriority } from "../types";
import TicketTable from "../components/TicketTable";
import Modal from "../components/Modal";

export default function TicketsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["tickets"], queryFn: () => listTickets({ limit: 100 }) });
  const filtered = useMemo(() => (query.data ?? []).filter(t =>
    (status === "all" || t.status === status) &&
    `${t.title} ${t.description} ${t.id}`.toLowerCase().includes(search.toLowerCase())
  ), [query.data, status, search]);
  const mutation = useMutation({
    mutationFn: () => createTicket({ title, description, priority }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["tickets"] }); setCreateOpen(false); setTitle(""); setDescription(""); setPriority("normal"); },
  });

  return <div className="page-content">
    <div className="page-heading"><div><div className="breadcrumb">Workspace <span>/</span> Tickets</div><h1>All tickets</h1><p>Manage requests, prioritize issues, and keep every customer in the loop.</p></div><button className="primary-button" onClick={() => setCreateOpen(true)}><Plus size={17} /> Create ticket</button></div>
    {query.isError && <div className="error-banner page-error">{(query.error as Error).message}</div>}
    <section className="content-panel tickets-panel">
      <div className="panel-heading"><div><h2>Ticket inbox</h2><p>{filtered.length} results in your workspace</p></div><span className="panel-icon"><SlidersHorizontal size={18} /></span></div>
      <div className="table-toolbar tickets-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, description or ID..." /></div><select className="filter-select" aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></div>
      {query.isLoading ? <div className="loading-state">Loading tickets<span className="loading-dot">…</span></div> : <TicketTable tickets={filtered} />}
    </section>
    {createOpen && <Modal title="Create a ticket" onClose={() => setCreateOpen(false)}><form className="modal-form" onSubmit={e => { e.preventDefault(); mutation.mutate(); }}>
      {mutation.isError && <div className="error-banner">{(mutation.error as Error).message}</div>}
      <label className="field-label">Ticket title<input required minLength={3} maxLength={200} value={title} onChange={e => setTitle(e.target.value)} placeholder="What does the customer need help with?" /></label>
      <label className="field-label">Description<textarea required maxLength={10000} rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Add details..." /></label>
      <label className="field-label">Priority<select value={priority} onChange={e => setPriority(e.target.value as TicketPriority)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setCreateOpen(false)}>Cancel</button><button className="primary-button" disabled={mutation.isPending}>{mutation.isPending ? "Creating..." : "Create ticket"}</button></div>
    </form></Modal>}
  </div>;
}