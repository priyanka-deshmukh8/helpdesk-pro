import type {
  Comment,
  LoginInput,
  RegisterInput,
  Ticket,
  TicketPriority,
  TicketStatus,
  TokenResponse,
  User,
} from "../types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");
const TOKEN_KEY = "helpdesk_access_token";
const USER_KEY = "helpdesk_user";
const TENANT_KEY = "helpdesk_tenant";

export const session = {
  token: () => localStorage.getItem(TOKEN_KEY),
  tenant: () => localStorage.getItem(TENANT_KEY) || "",
  user: (): User | null => {
    const value = localStorage.getItem(USER_KEY);
    if (!value) return null;
    try { return JSON.parse(value) as User; } catch { return null; }
  },
  save: (token: string, tenant: string, user: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(TENANT_KEY, tenant);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TENANT_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const token = session.token();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch {
    throw new Error(`Cannot reach the API at ${API_BASE}. Is the FastAPI server running?`);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { detail?: string } | null;
    if (response.status === 401) {
      session.clear();
      window.dispatchEvent(new Event("helpdesk:unauthorized"));
    }
    throw new Error(body?.detail || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function register(input: RegisterInput): Promise<User> {
  return request<User>("/auth/register", { method: "POST", body: JSON.stringify(input) });
}

export async function login(input: LoginInput): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(input) });
}

export function listTickets(filters: { status?: string; limit?: number; offset?: number } = {}): Promise<Ticket[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  params.set("limit", String(filters.limit ?? 100));
  params.set("offset", String(filters.offset ?? 0));
  return request<Ticket[]>(`/tickets?${params.toString()}`);
}

export function getTicket(id: number): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}`);
}

export function createTicket(input: { title: string; description: string; priority: TicketPriority }): Promise<Ticket> {
  return request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(input) });
}

export function updateTicketStatus(id: number, status: TicketStatus): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
}

export function assignTicket(id: number, assigned_to_id: number | null): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}/assignee`, { method: "PATCH", body: JSON.stringify({ assigned_to_id }) });
}

export function listComments(id: number): Promise<Comment[]> {
  return request<Comment[]>(`/tickets/${id}/comments`);
}

export function addComment(id: number, body: string, visibility: "public" | "internal"): Promise<Comment> {
  return request<Comment>(`/tickets/${id}/comments`, {
    method: "POST",
    body: JSON.stringify({ body, visibility }),
  });
}

export const apiBaseUrl = API_BASE;