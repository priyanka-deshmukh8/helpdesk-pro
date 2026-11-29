import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Menu, Bell, Search, ChevronDown } from "lucide-react";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TicketsPage from "./pages/TicketsPage";
import TicketDetailPage from "./pages/TicketDetailPage";
import { session } from "./lib/api";
import type { User } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(() => session.user());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const logout = () => { session.clear(); setUser(null); };
    window.addEventListener("helpdesk:unauthorized", logout);
    return () => window.removeEventListener("helpdesk:unauthorized", logout);
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  function handleAuthenticated(nextUser: User) {
    setUser(nextUser);
  }

  function logout() {
    session.clear();
    setUser(null);
  }

  if (!user || !session.token()) return <LoginPage onAuthenticated={handleAuthenticated} />;

  const pageTitle = location.pathname.startsWith("/tickets/") ? "Ticket details" : location.pathname === "/tickets" ? "Tickets" : "Overview";

  return <div className="app-shell">
    <Sidebar user={user} tenant={session.tenant()} onLogout={logout} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <div className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button><span className="topbar-page">{pageTitle}</span><span className="topbar-divider">/</span><span className="topbar-context">Help center</span></div><div className="topbar-right"><div className="topbar-search"><Search size={16} /><span>Search tickets</span><kbd>⌘ K</kbd></div><button className="icon-button notification-button" aria-label="Notifications (coming soon)" title="Notifications coming soon"><Bell size={18} /><i /></button><div className="topbar-user"><div className="profile-avatar small">{(user.full_name || user.email).split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase()}</div><ChevronDown size={14} /></div></div></header>
      <main><Routes><Route path="/" element={<DashboardPage />} /><Route path="/tickets" element={<TicketsPage />} /><Route path="/tickets/:id" element={<TicketDetailPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main>
      <footer className="app-footer"><span>HelpDesk Pro</span><span>Support, simplified.</span><span>API-connected workspace</span></footer>
    </div>
  </div>;
}