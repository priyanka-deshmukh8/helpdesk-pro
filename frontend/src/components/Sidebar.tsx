import { LifeBuoy, LayoutDashboard, Ticket as TicketIcon, Users, Settings, LogOut, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { User } from "../types";

interface Props {
  user: User | null;
  tenant: string;
  onLogout: () => void;
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ user, tenant, onLogout, open, onClose }: Props) {
  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/tickets", label: "All tickets", icon: TicketIcon, end: false },
  ];

  return <>
    {open && <button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><LifeBuoy size={21} strokeWidth={2.4} /></div>
        <div><div className="brand-name">HelpDesk<span>Pro</span></div><div className="brand-caption">SUPPORT WORKSPACE</div></div>
        <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="workspace-card">
        <div className="workspace-avatar">{(tenant || "H").slice(0, 1).toUpperCase()}</div>
        <div className="workspace-copy"><strong>{tenant || "Your workspace"}</strong><span>Support workspace</span></div>
        <span className="online-dot" />
      </div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
        </NavLink>)}
        <button className="nav-link nav-disabled" title="Team management is planned for a later phase"><Users size={18} strokeWidth={1.9} /><span>Team</span><span className="soon-label">Soon</span></button>
      </nav>
      <div className="sidebar-bottom">
        <div className="nav-section-label">PREFERENCES</div>
        <button className="nav-link nav-disabled" title="Settings are planned for a later phase"><Settings size={18} /><span>Settings</span></button>
        <div className="profile-card">
          <div className="profile-avatar">{(user?.full_name || "User").split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase()}</div>
          <div className="profile-info"><strong>{user?.full_name || "Signed in user"}</strong><span>{user?.role || "Member"}</span></div>
          <button className="icon-button logout-button" aria-label="Sign out" title="Sign out" onClick={onLogout}><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
  </>;
}