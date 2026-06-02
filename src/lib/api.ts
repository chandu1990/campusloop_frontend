import { API_URL, TENANT_SLUG } from "./config";
import { normalizeStartChatResponse } from "./messaging";

type RequestOptions = RequestInit & { token?: string | null; skipTenant?: boolean };

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, skipTenant, headers, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(skipTenant ? {} : { "X-Tenant-Slug": TENANT_SLUG }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(
      0,
      `Cannot reach the server at ${API_URL}. Start the backend with: cd campusloop_backend && bundle exec rails server -p 3001`
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      body.error ||
      body.errors?.join(", ") ||
      response.statusText ||
      "Request failed";
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

async function patchFormData<T>(path: string, formData: FormData, token: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "PATCH",
    headers: {
      "X-Tenant-Slug": TENANT_SLUG,
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error || "Request failed");
  }

  return response.json();
}

async function uploadRequest<T>(path: string, formData: FormData, token: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "X-Tenant-Slug": TENANT_SLUG,
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error || "Upload failed");
  }

  return response.json();
}

export const api = {
  getBranding: () =>
    request<{ branding: import("./types").TenantBranding }>(`/api/v1/tenants/${TENANT_SLUG}/branding`, {
      skipTenant: true,
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: import("./types").User }>("/api/v1/auth/login", {
      method: "POST",
      skipTenant: true,
      body: JSON.stringify({ tenant_slug: TENANT_SLUG, email, password }),
    }),

  register: (data: Record<string, unknown>) =>
    request<{ message: string; email: string; verification_required: boolean }>("/api/v1/auth/register", {
      method: "POST",
      skipTenant: true,
      body: JSON.stringify({ tenant_slug: TENANT_SLUG, user: data }),
    }),

  confirmEmail: (token: string) =>
    request<{ message: string; email: string }>("/api/v1/auth/confirm_email", {
      method: "POST",
      skipTenant: true,
      body: JSON.stringify({ token }),
    }),

  resendConfirmation: (email: string) =>
    request<{ message: string }>("/api/v1/auth/resend_confirmation", {
      method: "POST",
      skipTenant: true,
      body: JSON.stringify({ tenant_slug: TENANT_SLUG, email }),
    }),

  setPassword: (token: string, password: string, password_confirmation: string) =>
    request<{ message: string; email: string }>("/api/v1/auth/set_password", {
      method: "POST",
      skipTenant: true,
      body: JSON.stringify({ token, password, password_confirmation }),
    }),

  me: (token: string) =>
    request<{ user: import("./types").User }>("/api/v1/auth/me", { token }),

  getPosts: (token: string, page = 1) =>
    request<import("./types").PaginatedResponse<import("./types").Post>>(
      `/api/v1/posts?page=${page}`,
      { token }
    ),

  getEvents: (token: string, filter = "upcoming", page = 1) =>
    request<import("./types").PaginatedResponse<import("./types").Event>>(
      `/api/v1/events?filter=${filter}&page=${page}`,
      { token }
    ),

  getEvent: (token: string, eventId: number) =>
    request<{ event: import("./types").Event }>(`/api/v1/events/${eventId}`, { token }),

  getUsers: (token: string, params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return request<import("./types").PaginatedResponse<import("./types").User>>(
      `/api/v1/users?${query}`,
      { token }
    );
  },

  getUser: (token: string, userId: number) =>
    request<{ user: import("./types").User }>(`/api/v1/users/${userId}`, { token }),

  likePost: (token: string, postId: number) =>
    request<{ post: import("./types").Post }>(`/api/v1/posts/${postId}/like`, {
      method: "POST",
      token,
    }),

  getComments: (token: string, postId: number) =>
    request<{ data: import("./types").Comment[] }>(`/api/v1/posts/${postId}/comments`, { token }),

  createComment: (token: string, postId: number, content: string, gifUrl?: string) =>
    request<{ comment: import("./types").Comment }>(`/api/v1/posts/${postId}/comments`, {
      method: "POST",
      token,
      body: JSON.stringify({
        comment: {
          content: content || null,
          ...(gifUrl ? { gif_url: gifUrl } : {}),
        },
      }),
    }),

  sharePost: (token: string, postId: number, content?: string) =>
    request<{ post: import("./types").Post }>(`/api/v1/posts/${postId}/share`, {
      method: "POST",
      token,
      body: JSON.stringify({ content: content || "" }),
    }),

  createReport: (
    token: string,
    payload: { reportable_type: string; reportable_id: number; reason: string }
  ) =>
    request<{ report: import("./types").Report }>("/api/v1/reports", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  updatePost: (
    token: string,
    postId: number,
    options: {
      content: string;
      newFiles?: File[];
      removeMediaIds?: number[];
    }
  ) => {
    const { content, newFiles, removeMediaIds } = options;
    const hasMediaChanges =
      (newFiles && newFiles.length > 0) || (removeMediaIds && removeMediaIds.length > 0);

    if (hasMediaChanges) {
      const formData = new FormData();
      formData.append("post[content]", content);
      newFiles?.forEach((file) => formData.append("media[]", file));
      removeMediaIds?.forEach((id) => formData.append("remove_media_ids[]", String(id)));
      return patchFormData<{ post: import("./types").Post }>(
        `/api/v1/posts/${postId}`,
        formData,
        token
      );
    }

    return request<{ post: import("./types").Post }>(`/api/v1/posts/${postId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ post: { content } }),
    });
  },

  deletePost: (token: string, postId: number) =>
    request<void>(`/api/v1/posts/${postId}`, {
      method: "DELETE",
      token,
    }),

  createPost: (token: string, content: string, files?: File[]) => {
    if (files && files.length > 0) {
      const formData = new FormData();
      formData.append("post[content]", content);
      files.forEach((file) => formData.append("media[]", file));
      return uploadRequest<{ post: import("./types").Post }>("/api/v1/posts", formData, token);
    }
    return request<{ post: import("./types").Post }>("/api/v1/posts", {
      method: "POST",
      token,
      body: JSON.stringify({ post: { content } }),
    });
  },

  rsvpEvent: (token: string, eventId: number, status: string) =>
    request<{ event: import("./types").Event }>(`/api/v1/events/${eventId}/rsvp`, {
      method: "POST",
      token,
      body: JSON.stringify({ status }),
    }),

  getEventRsvps: (token: string, eventId: number) =>
    request<import("./types").EventRsvpsResponse>(`/api/v1/events/${eventId}/rsvps`, { token }),

  getNotifications: (token: string, unreadOnly = true) =>
    request<import("./types").PaginatedResponse<import("./types").Notification>>(
      `/api/v1/notifications${unreadOnly ? "?unread=true" : ""}`,
      { token }
    ),

  markNotificationRead: (token: string, notificationId: number) =>
    request<{ notification: import("./types").Notification }>(
      `/api/v1/notifications/${notificationId}/mark_read`,
      { method: "PATCH", token }
    ),

  markAllNotificationsRead: (token: string) =>
    request<void>("/api/v1/notifications/mark_all_read", { method: "POST", token }),

  getAdminDashboard: (token: string) =>
    request<{
      stats: Record<string, number>;
      charts: {
        users_by_role: Record<string, number>;
        signups_by_month: Array<{ label: string; count: number }>;
        posts_by_month: Array<{ label: string; count: number }>;
        report_status: Record<string, number>;
      };
      recent_users: import("./types").User[];
      upcoming_events: import("./types").Event[];
    }>("/api/v1/admin/dashboard", { token }),

  getAdminUsers: (token: string, params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return request<import("./types").PaginatedResponse<import("./types").User>>(
      `/api/v1/admin/users?${query}`,
      { token }
    );
  },

  createAdminUser: (token: string, user: Record<string, unknown>) =>
    request<{ user: import("./types").User }>("/api/v1/admin/users", {
      method: "POST",
      token,
      body: JSON.stringify({ user }),
    }),

  bulkCreateAdminUsers: (
    token: string,
    payload: {
      users: Record<string, unknown>[];
      default_password?: string;
      default_role?: string;
    }
  ) =>
    request<import("./types").BulkUserImportResponse>("/api/v1/admin/users/bulk", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  updateAdminUser: (token: string, userId: number, user: Record<string, unknown>) =>
    request<{ user: import("./types").User }>(`/api/v1/admin/users/${userId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ user }),
    }),

  deactivateAdminUser: (token: string, userId: number) =>
    request<void>(`/api/v1/admin/users/${userId}`, { method: "DELETE", token }),

  getAdminReports: (token: string, params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return request<{ data: import("./types").Report[] }>(`/api/v1/admin/reports?${query}`, { token });
  },

  updateAdminReport: (token: string, reportId: number, status: string) =>
    request<{ report: import("./types").Report }>(`/api/v1/admin/reports/${reportId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ status }),
    }),

  moderateAdminPost: (token: string, postId: number, actionType: "unpublish" | "delete" | "publish") =>
    request<{ post?: import("./types").Post }>(`/api/v1/admin/posts/${postId}/moderate`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ action_type: actionType }),
    }),

  getBranches: (token?: string) =>
    request<{ data: import("./types").Branch[] }>("/api/v1/branches", { token }),

  createBranch: (token: string, branch: Record<string, unknown>) =>
    request<{ branch: import("./types").Branch }>("/api/v1/branches", {
      method: "POST",
      token,
      body: JSON.stringify({ branch }),
    }),

  updateBranch: (token: string, branchId: number, branch: Record<string, unknown>) =>
    request<{ branch: import("./types").Branch }>(`/api/v1/branches/${branchId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ branch }),
    }),

  updateTenant: (token: string, tenant: Record<string, unknown>) =>
    request<{ tenant: Record<string, unknown> }>("/api/v1/tenant", {
      method: "PATCH",
      token,
      body: JSON.stringify({ tenant }),
    }),

  updateProfile: (token: string, userId: number, data: Record<string, unknown>, photo?: File) => {
    if (photo) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => formData.append(`user[${key}][]`, String(v)));
        } else if (value != null && typeof value === "object") {
          Object.entries(value as Record<string, unknown>).forEach(([nestedKey, nestedValue]) => {
            if (nestedValue != null) {
              formData.append(`user[${key}][${nestedKey}]`, String(nestedValue));
            }
          });
        } else if (value != null) {
          formData.append(`user[${key}]`, String(value));
        }
      });
      formData.append("profile_photo", photo);
      return patchFormData<{ user: import("./types").User }>(
        `/api/v1/users/${userId}`,
        formData,
        token
      );
    }
    return request<{ user: import("./types").User }>(`/api/v1/users/${userId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ user: data }),
    });
  },

  graduate: (token: string, userId: number) =>
    request<{ message: string; user: import("./types").User }>(`/api/v1/users/${userId}/graduate`, {
      method: "POST",
      token,
    }),

  uploadFile: (token: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return uploadRequest<import("./types").UploadResult>("/api/v1/uploads", formData, token);
  },

  getChats: (token: string) =>
    request<{ data: import("./types").Chat[] }>("/api/v1/chats", { token }),

  getChat: (token: string, chatId: number) =>
    request<{ chat: import("./types").Chat }>(`/api/v1/chats/${chatId}`, { token }),

  getChatMessages: (token: string, chatId: number, page = 1) =>
    request<import("./types").PaginatedResponse<import("./types").Message>>(
      `/api/v1/chats/${chatId}/messages?page=${page}`,
      { token }
    ),

  createDirectChat: async (token: string, recipientId: number) => {
    const body = await request<import("./types").StartChatResponse & { chat?: import("./types").Chat }>(
      "/api/v1/chats",
      {
        method: "POST",
        token,
        body: JSON.stringify({ recipient_id: recipientId }),
      }
    );
    return normalizeStartChatResponse(body);
  },

  getChatRequests: (token: string, direction?: "incoming" | "outgoing") =>
    request<{ data: import("./types").ChatRequest[] }>(
      `/api/v1/chat_requests${direction ? `?direction=${direction}` : ""}`,
      { token }
    ),

  acceptChatRequest: (token: string, requestId: number) =>
    request<{ chat: import("./types").Chat; chat_request: import("./types").ChatRequest }>(
      `/api/v1/chat_requests/${requestId}/accept`,
      { method: "PATCH", token }
    ),

  declineChatRequest: (token: string, requestId: number) =>
    request<{ chat_request: import("./types").ChatRequest }>(
      `/api/v1/chat_requests/${requestId}/decline`,
      { method: "PATCH", token }
    ),

  clearChat: (token: string, chatId: number) =>
    request<void>(`/api/v1/chats/${chatId}/clear`, { method: "DELETE", token }),

  deleteChat: (token: string, chatId: number) =>
    request<void>(`/api/v1/chats/${chatId}`, { method: "DELETE", token }),

  createGroupChat: (token: string, name: string, participantIds: number[]) =>
    request<{ chat: import("./types").Chat }>("/api/v1/chats", {
      method: "POST",
      token,
      body: JSON.stringify({ name, participant_ids: participantIds }),
    }),

  sendMessage: (
    token: string,
    chatId: number,
    content: string,
    attachmentSignedId?: string,
    messageType = "text",
    gifUrl?: string
  ) =>
    request<{ message: import("./types").Message }>(`/api/v1/chats/${chatId}/messages`, {
      method: "POST",
      token,
      body: JSON.stringify({
        message: {
          content,
          message_type: messageType,
          ...(gifUrl ? { gif_url: gifUrl } : {}),
        },
        ...(attachmentSignedId ? { attachment_signed_id: attachmentSignedId } : {}),
      }),
    }),

  createEvent: (token: string, event: Record<string, unknown>, banner?: File) => {
    if (banner) {
      const formData = new FormData();
      Object.entries(event).forEach(([key, value]) => {
        if (value != null) formData.append(`event[${key}]`, String(value));
      });
      formData.append("banner", banner);
      return uploadRequest<{ event: import("./types").Event }>("/api/v1/events", formData, token);
    }
    return request<{ event: import("./types").Event }>("/api/v1/events", {
      method: "POST",
      token,
      body: JSON.stringify({ event }),
    });
  },

  updateEvent: (token: string, eventId: number, event: Record<string, unknown>, banner?: File) => {
    if (banner) {
      const formData = new FormData();
      Object.entries(event).forEach(([key, value]) => {
        if (value != null) formData.append(`event[${key}]`, String(value));
      });
      formData.append("banner", banner);
      return patchFormData<{ event: import("./types").Event }>(
        `/api/v1/events/${eventId}`,
        formData,
        token
      );
    }
    return request<{ event: import("./types").Event }>(`/api/v1/events/${eventId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ event }),
    });
  },

  deleteEvent: (token: string, eventId: number) =>
    request<void>(`/api/v1/events/${eventId}`, { method: "DELETE", token }),
};

export { ApiError };
