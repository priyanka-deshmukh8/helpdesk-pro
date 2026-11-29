import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Clock3, Plus, Search, Ticket as TicketIcon, CheckCircle2, CircleDot, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { createTicket, listTickets } from "../lib/api";
import type { TicketPriority } from "../types";
import TicketTable from "../components/TicketTable";
import Modal from "../components/Modal";

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const queryClient = useQueryClient();
  const ticketsQuery = useQuery({ queryKey: ["tickets"], queryFn: () => listTickets({ limit: 100 }) });
  const tickets = ticketsQuery.data ?? [];
  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => t.status === "open").length,
    progress: tickets.filter(t => t.status === "in_progress").length,
    resolved: tickets.filter(t => t.status === "resolved" || t.status === "closed").length,
    urgent: tickets.filter(t => t.priority === "urgent" && t.status !== "resolved" && t.status !== "closed").length,
  }), [tickets]);
  const filtered = tickets.filter(t => `${t.title} ${t.description} ${t.id}`.toLowerCase().includes(search.toLowerCase()));
  const createMutation = useMutation({
    mutationFn: () => createTicket({ title, description, priority }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["tickets"] }); setModalOpen(false); setTitle(""); setDescription(""); setPriority("normal"); },
  });

  return <div className="page-content">
    <div className="page-heading"><div><div className="breadcrumb">Workspace <span>/</span> Overview</div><h1>Good to see you <span className="wave">✦</span></h1><p>Here’s what’s happening across your support desk today.</p></div><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Create ticket</button></div>
    {ticketsQuery.isError && <div className="error-banner page-error">{(ticketsQuery.error as Error).message}</div>}
    <div className="stats-grid">
      <StatCard label="Total tickets" value={stats.total} note="Across your workspace" icon={<TicketIcon size={19} />} tone="blue" />
      <StatCard label="Open tickets" value={stats.open} note="Waiting for a response" icon={<CircleDot size={19} />} tone="amber" />
      <StatCard label="In progress" value={stats.progress} note="Currently being handled" icon={<Clock3 size={19} />} tone="violet" />
      <StatCard label="Resolved" value={stats.resolved} note="Resolved or closed" icon={<CheckCircle2 size={19} />} tone="green" />
    </div>
    <div className="insight-banner"><div className="insight-icon"><Zap size={20} fill="currentColor" /></div><div className="insight-copy"><strong>{stats.urgent ? `${stats.urgent} urgent ${stats.urgent === 1 ? "ticket needs" : "tickets need"} attention` : "Your support desk, in one place"}</strong><span>{stats.urgent ? "Review urgent tickets and keep customers informed." : "Create tickets, assign ownership, and keep every conversation moving."}</span></div><Link to="/tickets" className="insight-link">View tickets <ArrowRight size={15} /></Link></div>
    <section className="content-panel">
      <div className="panel-heading"><div><h2>Recent tickets</h2><p>Your latest customer requests and issues</p></div><Link to="/tickets" className="text-link">View all <ArrowUpRight size={15} /></Link></div>
      <div className="table-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tickets..." aria-label="Search tickets" /></div><span className="results-count">{filtered.length} {filtered.length === 1 ? "ticket" : "tickets"}</span></div>
      {ticketsQuery.isLoading ? <div className="loading-state">Loading your tickets<span className="loading-dot">…</span></div> : <TicketTable tickets={filtered.slice(0, 6)} compact />}
    </section>
    {modalOpen && <Modal title="Create a ticket" onClose={() => setModalOpen(false)}>
      <form className="modal-form" onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}>
        {createMutation.isError && <div className="error-banner">{(createMutation.error as Error).message}</div>}
        <label className="field-label">Ticket title<input required minLength={3} maxLength={200} value={title} onChange={e => setTitle(e.target.value)} placeholder="What does the customer need help with?" /></label>
        <label className="field-label">Description<textarea required maxLength={10000} rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Add details to help your team investigate..." /></label>
        <label className="field-label">Priority<select value={priority} onChange={e => setPriority(e.target.value as TicketPriority)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" disabled={createMutation.isPending}>{createMutation.isPending ? "Creating..." : "Create ticket"}<ArrowRight size={16} /></button></div>
      </form>
    </Modal>}
  </div>;
}

function StatCard({ label, value, note, icon, tone }: { label: string; value: number; note: string; icon: ReactNode; tone: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></article>;
}