import type { Message } from "./types";

export function mergeMessages(existing: Message[], incoming: Message[]): Message[] {
  const byId = new Map<number, Message>();

  for (const message of existing) {
    byId.set(message.id, message);
  }

  for (const message of incoming) {
    const previous = byId.get(message.id);
    if (!previous) {
      byId.set(message.id, message);
      continue;
    }

    byId.set(message.id, {
      ...previous,
      ...message,
      attachment_url: message.attachment_url ?? previous.attachment_url,
      attachment_content_type: message.attachment_content_type ?? previous.attachment_content_type,
      gif_url: message.gif_url ?? previous.gif_url,
    });
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
}
