export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type Status = 'Submitted' | 'In Progress' | 'Resolved' | 'Closed';

export interface TicketComment {
  id: number;
  request_id: number;
  author_name: string;
  author_role: string;
  comment: string;
  created_at: string;
}

export interface SupportRequest {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  reporter_name: string;
  reporter_email: string;
  priority: Priority;
  status: Status;
  assigned_to?: string | null;
  resolution_notes?: string | null;
  attachment_url?: string | null;
  created_at: string;
  updated_at: string;
  comments?: TicketComment[];
}

export interface BulletinPost {
  id: number;
  title: string;
  content: string;
  category: string;
  priority: string;
  event_date?: string | null;
  venue?: string | null;
  author: string;
  is_pinned: boolean;
  interested_count: number;
  created_at: string;
}

export interface CommunityMessage {
  id: number;
  channel: string;
  user_name: string;
  user_role: string;
  department: string;
  content: string;
  likes: number;
  created_at: string;
}

export interface ChannelMeta {
  id: string;
  name: string;
  title: string;
  description: string;
  icon: string;
}

export interface Helpline {
  name: string;
  phone: string;
  category: string;
  hours: string;
  location: string;
}

export interface DashboardStats {
  total: number;
  submitted: number;
  in_progress: number;
  resolved: number;
  urgent: number;
  total_announcements: number;
  total_messages: number;
}
