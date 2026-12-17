import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe("Static Security & Architecture Audit", () => {
  const root = process.cwd();
  const srcFiles = collectSourceFiles(path.join(root, "src"));

  it("ensures frontend src/ never imports firebase-admin or references server secrets", () => {
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/firebase-admin/);
      expect(content).not.toMatch(/FIREBASE_ADMIN_PRIVATE_KEY/);
      expect(content).not.toMatch(/FIREBASE_ADMIN_CLIENT_EMAIL/);
      expect(content).not.toMatch(/CAPTCHA_SECRET_KEY/);
      expect(content).not.toMatch(/GEMINI_API_KEY/);
    }
  });

  it("ensures chatbot uses sessionStorage and never writes to Firestore or localStorage", () => {
    const chatbotFiles = collectSourceFiles(path.join(root, "src/features/chatbot"));
    for (const file of chatbotFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/localStorage/);
      expect(content).not.toMatch(/firebase\/firestore/);
      expect(content).not.toMatch(/generativelanguage\.googleapis\.com/);
    }
  });

  it("verifies Firestore security rules enforce default-deny, Admin MFA, and append-only audit logs", () => {
    const rules = fs.readFileSync(path.join(root, "firebase/firestore.rules"), "utf8");
    expect(rules).toContain("allow read, write: if false;");
    expect(rules).toContain("request.auth.token.email_verified == true");
    expect(rules).toContain("request.auth.token.firebase.sign_in_second_factor != null");
    expect(rules).toMatch(/match \/enquiry_activity\/\{activityId\}[\s\S]*allow write: if false;/);
    expect(rules).toMatch(/match \/users\/\{uid\}[\s\S]*allow write: if false;/);
    expect(rules).toMatch(/match \/rate_limits\/\{bucketId\}[\s\S]*allow read, write: if false;/);
  });

  it("verifies .gitignore excludes .env and .env.* while keeping .env.example", () => {
    const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
    expect(gitignore).toContain(".env");
    expect(gitignore).toContain(".env.*");
    expect(gitignore).toContain("!.env.example");
  });
});
