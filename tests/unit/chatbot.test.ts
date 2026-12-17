import { beforeEach, describe, expect, it } from "vitest";
import { matchFaqQuestion } from "../../src/features/chatbot/matching/faqMatcher";
import { UNKNOWN_FALLBACK_RESPONSE } from "../../src/features/chatbot/knowledge-base/faqData";
import {
  clearChatSessionHistory,
  loadChatSessionHistory,
  saveChatSessionHistory,
} from "../../src/features/chatbot/storage/chatSessionStorage";

describe("Restricted FAQ Chatbot", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it("matches verified school questions across categories and synonyms", () => {
    const boardRes = matchFaqQuestion("What is the CBSE affiliation number?");
    expect(boardRes.matched).toBe(true);
    expect(boardRes.answer).toContain("1931787");
    expect(boardRes.answer).toContain("57418");

    const streamRes = matchFaqQuestion("Which streams are offered in Class 11 and 12?");
    expect(streamRes.matched).toBe(true);
    expect(streamRes.category).toBe("classes");
    expect(streamRes.answer).toContain("Science");
    expect(streamRes.answer).toContain("Commerce");

    const facilitiesRes = matchFaqQuestion("Does the school have VR classrooms and football turf?");
    expect(facilitiesRes.matched).toBe(true);
    expect(facilitiesRes.category).toBe("facilities");
    expect(facilitiesRes.answer).toContain("Robotics Lab");

    const busRes = matchFaqQuestion("Is school bus GPS tracking available?");
    expect(busRes.matched).toBe(true);
    expect(busRes.category).toBe("transport");

    const feeRes = matchFaqQuestion("What are the tuition charges for kindergarten?");
    expect(feeRes.matched).toBe(true);
    expect(feeRes.category).toBe("academic_year");

    const locRes = matchFaqQuestion("Where is the school located in Chennai?");
    expect(locRes.matched).toBe(true);
    expect(locRes.category).toBe("contact");
    expect(locRes.answer).toContain("600096");
  });

  it("never fabricates answers for unverified or off-topic questions", () => {
    const unknownQueries = [
      "What is the capital of France?",
      "Solve 2x + 5 = 19",
      "Write a poem about quantum computing",
      "What is the weather in Chennai tomorrow?",
      "What is the canteen lunch menu next Tuesday?",
      "Will my child receive a 50% scholarship?",
    ];

    for (const q of unknownQueries) {
      const res = matchFaqQuestion(q);
      expect(res.matched).toBe(false);
      expect(res.category).toBe("unknown");
      expect(res.answer).toBe(UNKNOWN_FALLBACK_RESPONSE);
      expect(res.actionLink?.to).toBe("/contact#enquiry-form");
    }
  });

  it("persists chat history only in sessionStorage and never localStorage", () => {
    const initial = loadChatSessionHistory();
    expect(initial.length).toBe(1);

    const updated = [
      ...initial,
      {
        id: "u1",
        sender: "user" as const,
        text: "Where is the school located?",
        timestamp: new Date().toISOString(),
      },
    ];

    saveChatSessionHistory(updated);
    expect(window.sessionStorage.getItem("tvs_faq_chat_history_v1")).not.toBeNull();
    expect(window.localStorage.length).toBe(0);

    const loaded = loadChatSessionHistory();
    expect(loaded).toHaveLength(2);

    const cleared = clearChatSessionHistory();
    expect(cleared).toHaveLength(1);
    expect(window.sessionStorage.getItem("tvs_faq_chat_history_v1")).toBeNull();
  });
});
