import { BulletinPost, CommunityMessage, DashboardStats, Helpline, SupportRequest, TicketComment } from './types';

const API_BASE = 'http://127.0.0.1:8000/api';

export async function fetchHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('API Offline');
  return res.json();
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/dashboard`);
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
}

export async function fetchHelplines(): Promise<Helpline[]> {
  const res = await fetch(`${API_BASE}/helplines`);
  if (!res.ok) throw new Error('Failed to fetch helplines');
  return res.json();
}

// ---------------- Requests ----------------
export async function fetchRequests(params?: {
  search?: string;
  category?: string;
  status?: string;
  priority?: string;
}): Promise<SupportRequest[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.category && params.category !== 'All') query.set('category', params.category);
  if (params?.status && params.status !== 'All') query.set('status', params.status);
  if (params?.priority && params.priority !== 'All') query.set('priority', params.priority);

  const res = await fetch(`${API_BASE}/requests?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch requests');
  return res.json();
}

export async function fetchRequestDetail(id: number): Promise<SupportRequest> {
  const res = await fetch(`${API_BASE}/requests/${id}`);
  if (!res.ok) throw new Error('Failed to fetch request details');
  return res.json();
}

export async function createSupportRequest(data: {
  title: string;
  description: string;
  category: string;
  location: string;
  reporter_name: string;
  reporter_email: string;
  priority: string;
  attachment_url?: string;
}): Promise<SupportRequest> {
  const res = await fetch(`${API_BASE}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail?.[0]?.msg || err.detail || 'Failed to submit request');
  }
  return res.json();
}

export async function updateRequestStatus(
  id: number,
  updates: { status?: string; priority?: string; assigned_to?: string | null; resolution_notes?: string | null }
): Promise<SupportRequest> {
  const res = await fetch(`${API_BASE}/requests/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Failed to update request');
  return res.json();
}

export async function addTicketComment(
  requestId: number,
  data: { author_name: string; author_role: string; comment: string }
): Promise<TicketComment> {
  const res = await fetch(`${API_BASE}/requests/${requestId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to add comment');
  return res.json();
}

export async function deleteSupportRequest(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/requests/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete request');
}

// ---------------- Bulletin ----------------
export async function fetchBulletin(category?: string, search?: string): Promise<BulletinPost[]> {
  const query = new URLSearchParams();
  if (category && category !== 'All') query.set('category', category);
  if (search) query.set('search', search);

  const res = await fetch(`${API_BASE}/bulletin?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch bulletin');
  return res.json();
}

export async function createBulletinPost(data: {
  title: string;
  content: string;
  category: string;
  priority: string;
  event_date?: string;
  venue?: string;
  author: string;
  is_pinned?: boolean;
}): Promise<BulletinPost> {
  const res = await fetch(`${API_BASE}/bulletin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail?.[0]?.msg || err.detail || 'Failed to post announcement');
  }
  return res.json();
}

export async function toggleBulletinInterest(id: number): Promise<{ id: number; interested_count: number }> {
  const res = await fetch(`${API_BASE}/bulletin/${id}/interest`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to update interest');
  return res.json();
}

export async function toggleBulletinPin(id: number): Promise<BulletinPost> {
  const res = await fetch(`${API_BASE}/bulletin/${id}/pin`, { method: 'PATCH' });
  if (!res.ok) throw new Error('Failed to toggle pin');
  return res.json();
}

export async function deleteBulletinPost(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/bulletin/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete bulletin post');
}

// ---------------- Community Chat ----------------
export async function fetchCommunityChannels() {
  const res = await fetch(`${API_BASE}/community/channels`);
  if (!res.ok) throw new Error('Failed to fetch channels');
  return res.json();
}

export async function fetchMessages(channel: string): Promise<CommunityMessage[]> {
  const res = await fetch(`${API_BASE}/community/messages?channel=${encodeURIComponent(channel)}`);
  if (!res.ok) throw new Error('Failed to fetch messages');
  return res.json();
}

export async function sendCommunityMessage(data: {
  channel: string;
  user_name: string;
  user_role: string;
  department: string;
  content: string;
}): Promise<CommunityMessage> {
  const res = await fetch(`${API_BASE}/community/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}

export async function likeCommunityMessage(id: number): Promise<{ id: number; likes: number }> {
  const res = await fetch(`${API_BASE}/community/messages/${id}/like`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to like message');
  return res.json();
}

export async function deleteCommunityMessage(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/community/messages/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete message');
}
