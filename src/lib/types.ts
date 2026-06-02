export interface TenantBranding {
  app_name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  homepage_background_url: string | null;
  institution_details: string | null;
}

export interface Branch {
  id: number;
  name: string;
  slug: string;
  location?: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  batch_year?: number;
  alumni_of_institution?: boolean;
  branch?: Branch | null;
  profile_photo_url?: string | null;
  online_status?: string;
  bio?: string;
  skills?: string[];
  interests?: string[];
  current_company?: string;
  current_position?: string;
  active?: boolean;
  social_links?: Record<string, string>;
  achievements?: Array<{ title: string; year?: number }>;
  contact_preferences?: ContactPreferences;
}

export type WhoCanMessage = "everyone" | "requests_only" | "nobody";

export interface ContactPreferences {
  who_can_message?: WhoCanMessage;
}

export interface ChatRequest {
  id: number;
  status: "pending" | "accepted" | "declined";
  message?: string | null;
  requester: User;
  recipient: User;
  created_at: string;
  responded_at?: string | null;
}

export type StartChatResponse = {
  status: "open" | "request_sent" | "request_pending" | "request_incoming";
  chat?: Chat;
  chat_request?: ChatRequest;
  message?: string;
};

export interface PostMedia {
  id?: number;
  url: string;
  content_type: string;
  filename: string;
}

export interface Post {
  id: number;
  content: string;
  post_type: string;
  hashtags: string[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  user: User;
  media: PostMedia[];
  media_urls: string[];
  shared_post?: Post | null;
  liked_by_current_user?: boolean;
  reported_by_current_user?: boolean;
  created_at: string;
}

export interface Comment {
  id: number;
  content: string | null;
  gif_url?: string | null;
  user: User;
  created_at: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at?: string;
  status: string;
  event_type: string;
  max_attendees?: number | null;
  rsvps_count: number;
  banner_url?: string | null;
  branch?: Branch | null;
  creator: User;
  current_user_rsvp?: string | null;
}

export interface EventRsvpEntry {
  id: number;
  status: string;
  created_at: string;
  user: User;
}

export interface EventRsvpsResponse {
  counts: {
    going: number;
    maybe: number;
    not_going: number;
  };
  going: EventRsvpEntry[];
  maybe: EventRsvpEntry[];
  not_going: EventRsvpEntry[];
}

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  body: string;
  data?: {
    chat_id?: number;
    message_id?: number;
    event_id?: number;
    post_id?: number;
  };
  read_at: string | null;
  created_at: string;
}

export interface Chat {
  id: number;
  chat_type: string;
  name: string;
  participants: User[];
  last_message?: Message | null;
  updated_at: string;
  messages?: Message[];
  messaging_allowed?: boolean;
}

export interface Message {
  id: number;
  content: string;
  message_type: string;
  gif_url?: string | null;
  attachment_url?: string | null;
  attachment_content_type?: string | null;
  user: User;
  created_at: string;
}

export interface UploadResult {
  signed_id: string;
  url: string;
  filename: string;
  content_type: string;
  byte_size: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    total_pages: number;
    total_count: number;
    per_page: number;
  };
}

export interface BulkUserImportResult {
  row: number;
  email: string | null;
  status: "created" | "failed";
  user_id: number | null;
  errors: string[];
  invited?: boolean;
}

export interface BulkUserImportResponse {
  created_count: number;
  failed_count: number;
  results: BulkUserImportResult[];
}

export interface Report {
  id: number;
  reason: string;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  reportable_type: string;
  reportable_id: number;
  reportable?: {
    type: "Post";
    id: number;
    content: string;
    published: boolean;
    author_name: string;
  };
  reporter: User;
  created_at: string;
}
