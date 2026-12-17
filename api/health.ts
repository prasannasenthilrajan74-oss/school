import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isFirebaseAdminConfigured } from "./_lib/firebaseAdmin";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  return res.status(200).json({
    ok: true,
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
    appCheckEnforced: process.env.ENFORCE_APP_CHECK === "true",
    captchaConfigured: Boolean(process.env.CAPTCHA_SECRET_KEY),
    timestamp: new Date().toISOString(),
  });
}
