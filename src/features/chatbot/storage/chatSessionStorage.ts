export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  category?: string;
  matched?: boolean;
  followUpSuggestions?: string[];
  actionLink?: { label: string; to: string };
}

const SESSION_KEY = "tvs_faq_chat_history_v1";

export function createWelcomeMessages(): ChatMessage[] {
  return [
    {
      id: "welcome-1",
      sender: "bot",
      text: "Welcome to Thiruvalluvar Vidhyashram's School FAQ Assistant. I can answer verified questions about CBSE affiliation, classes, admissions, facilities, transport, office timings, and campus contact details. Chat history stays only in this browser tab session.",
      timestamp: new Date().toISOString(),
      matched: true,
      followUpSuggestions: [
        "What classes and streams are offered?",
        "How do I submit an admission enquiry?",
        "What campus facilities are available?",
        "Where is the school located?",
      ],
    },
  ];
}

export function loadChatSessionHistory(): ChatMessage[] {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return createWelcomeMessages();
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return createWelcomeMessages();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createWelcomeMessages();
    }
    return parsed as ChatMessage[];
  } catch {
    return createWelcomeMessages();
  }
}

export function saveChatSessionHistory(messages: ChatMessage[]): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-40)));
  } catch {
    // Ignore storage quota exceptions gracefully
  }
}

export function clearChatSessionHistory(): ChatMessage[] {
  const initial = createWelcomeMessages();
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  }
  return initial;
}
