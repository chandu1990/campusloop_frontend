import type { Chat, StartChatResponse } from "./types";

export function getStartChatFeedback(result: StartChatResponse) {
  if (result.chat && (!result.status || result.status === "open")) {
    return { kind: "success" as const, message: null, chat: result.chat };
  }

  switch (result.status) {
    case "open":
      return { kind: "success" as const, message: null, chat: result.chat };
    case "request_sent":
      return {
        kind: "info" as const,
        message:
          result.message ||
          "Chat request sent. They'll need to accept before you can message.",
      };
    case "request_pending":
      return {
        kind: "info" as const,
        message: result.message || "Chat request already pending.",
      };
    case "request_incoming":
      return {
        kind: "incoming" as const,
        message:
          result.message || "They already sent you a request. Accept it from Messages.",
        chatRequest: result.chat_request,
      };
    default:
      return {
        kind: "info" as const,
        message: result.message || "Unable to start chat.",
      };
  }
}

export const WHO_CAN_MESSAGE_OPTIONS = [
  {
    value: "everyone",
    label: "Everyone",
    description: "Anyone at your school can message you directly.",
  },
  {
    value: "requests_only",
    label: "Requests only",
    description: "People must send a request and you must accept before they can chat with you.",
  },
  {
    value: "nobody",
    label: "Nobody",
    description: "Block new chat requests and direct messages.",
  },
] as const;

export function whoCanMessageLabel(value?: string) {
  return WHO_CAN_MESSAGE_OPTIONS.find((option) => option.value === value)?.label || "Everyone";
}

export function normalizeStartChatResponse(body: StartChatResponse & { chat?: Chat }): StartChatResponse {
  if (body.chat && !body.status) {
    return { ...body, status: "open", chat: body.chat };
  }

  return body;
}
