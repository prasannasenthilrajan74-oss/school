import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type DocStore = Record<string, Record<string, unknown>>;

const store: Record<string, DocStore> = {
  users: {},
  enquiries: {},
  enquiry_activity: {},
  duplicate_reviews: {},
  system_settings: {},
  rate_limits: {},
};

interface MockTokenRecord {
  uid: string;
  email: string;
  role: "admin" | "staff";
  emailVerified: boolean;
  disabled: boolean;
  mfaEnrolled: boolean;
  secondFactor: string | null;
}

const authUsers = new Map<string, MockTokenRecord>();
const tokens = new Map<string, MockTokenRecord>();
let autoIdSeq = 1;

function makeDocRef(collectionName: string, docId: string) {
  return {
    id: docId,
    path: `${collectionName}/${docId}`,
    async get() {
      const data = store[collectionName]?.[docId];
      return {
        id: docId,
        exists: Boolean(data),
        ref: makeDocRef(collectionName, docId),
        data: () => (data ? { ...data } : undefined),
      };
    },
    async set(data: Record<string, unknown>, options?: { merge?: boolean }) {
      store[collectionName] ||= {};
      store[collectionName][docId] = options?.merge
        ? { ...(store[collectionName][docId] || {}), ...data }
        : { ...data };
    },
    async update(data: Record<string, unknown>) {
      store[collectionName] ||= {};
      store[collectionName][docId] = {
        ...(store[collectionName][docId] || {}),
        ...data,
      };
    },
    async delete() {
      delete store[collectionName]?.[docId];
    },
  };
}

function makeQuery(
  collectionName: string,
  filters: Array<{ field: string; value: unknown }> = [],
  sortField?: string,
  sortDir: "asc" | "desc" = "asc",
  maxLimit?: number
) {
  return {
    where(field: string, _op: string, value: unknown) {
      return makeQuery(
        collectionName,
        [...filters, { field, value }],
        sortField,
        sortDir,
        maxLimit
      );
    },
    orderBy(field: string, dir: "asc" | "desc" = "asc") {
      return makeQuery(collectionName, filters, field, dir, maxLimit);
    },
    limit(n: number) {
      return makeQuery(collectionName, filters, sortField, sortDir, n);
    },
    async get() {
      const docsObj = store[collectionName] || {};
      let entries = Object.entries(docsObj).map(([id, data]) => ({
        id,
        ref: makeDocRef(collectionName, id),
        data: () => ({ ...data }),
      }));

      for (const f of filters) {
        entries = entries.filter((e) => e.data()[f.field] === f.value);
      }

      if (sortField) {
        entries.sort((a, b) => {
          const av = String(a.data()[sortField] ?? "");
          const bv = String(b.data()[sortField] ?? "");
          return sortDir === "desc" ? bv.localeCompare(av) : av.localeCompare(bv);
        });
      }

      if (maxLimit !== undefined) {
        entries = entries.slice(0, maxLimit);
      }

      return {
        empty: entries.length === 0,
        docs: entries,
      };
    },
  };
}

const mockDb = {
  collection(name: string) {
    return {
      doc(id?: string) {
        const docId = id || `${name}_${autoIdSeq++}`;
        return makeDocRef(name, docId);
      },
      where(field: string, op: string, value: unknown) {
        return makeQuery(name, [{ field, value }]);
      },
      orderBy(field: string, dir: "asc" | "desc" = "asc") {
        return makeQuery(name, [], field, dir);
      },
      async get() {
        return makeQuery(name).get();
      },
    };
  },
  batch() {
    const ops: Array<() => Promise<void>> = [];
    return {
      set(ref: ReturnType<typeof makeDocRef>, data: Record<string, unknown>, opts?: { merge?: boolean }) {
        ops.push(() => ref.set(data, opts));
      },
      update(ref: ReturnType<typeof makeDocRef>, data: Record<string, unknown>) {
        ops.push(() => ref.update(data));
      },
      delete(ref: ReturnType<typeof makeDocRef>) {
        ops.push(() => ref.delete());
      },
      async commit() {
        for (const fn of ops) await fn();
      },
    };
  },
  async runTransaction<T>(fn: (tx: { get: (ref: ReturnType<typeof makeDocRef>) => Promise<unknown>; set: (ref: ReturnType<typeof makeDocRef>, data: Record<string, unknown>, opts?: { merge?: boolean }) => void }) => Promise<T>) {
    const tx = {
      get: (ref: ReturnType<typeof makeDocRef>) => ref.get(),
      set: (ref: ReturnType<typeof makeDocRef>, data: Record<string, unknown>, opts?: { merge?: boolean }) => {
        void ref.set(data, opts);
      },
    };
    return fn(tx);
  },
};

const mockAuth = {
  async verifyIdToken(token: string) {
    const record = tokens.get(token);
    if (!record) throw Object.assign(new Error("Invalid token"), { code: "auth/argument-error" });
    return {
      uid: record.uid,
      email: record.email,
      role: record.role,
      email_verified: record.emailVerified,
      firebase: {
        sign_in_second_factor: record.secondFactor,
      },
    };
  },
  async getUser(uid: string) {
    const u = authUsers.get(uid);
    if (!u) throw new Error("User not found");
    return {
      uid: u.uid,
      email: u.email,
      displayName: u.uid,
      disabled: u.disabled,
      emailVerified: u.emailVerified,
      multiFactor: {
        enrolledFactors: u.mfaEnrolled ? [{ uid: "mfa-1", factorId: "totp" }] : [],
      },
    };
  },
  async createUser(params: { email: string; password: string; displayName: string; emailVerified: boolean; disabled: boolean }) {
    const uid = `staff_${autoIdSeq++}`;
    const rec: MockTokenRecord = {
      uid,
      email: params.email,
      role: "staff",
      emailVerified: params.emailVerified,
      disabled: params.disabled,
      mfaEnrolled: false,
      secondFactor: null,
    };
    authUsers.set(uid, rec);
    return { uid };
  },
  async setCustomUserClaims() {},
  async updateUser(uid: string, updates: { disabled?: boolean; password?: string }) {
    const u = authUsers.get(uid);
    if (u && typeof updates.disabled === "boolean") {
      u.disabled = updates.disabled;
    }
  },
  async revokeRefreshTokens() {},
  async deleteUser(uid: string) {
    authUsers.delete(uid);
  },
};

vi.mock("../../api/_lib/firebaseAdmin", () => ({
  isFirebaseAdminConfigured: () => true,
  getAdminDb: () => mockDb,
  getAdminAuth: () => mockAuth,
  getAdminAppCheck: () => ({ verifyToken: async () => ({}) }),
}));

import submitHandler from "../../api/enquiries/submit";
import listHandler from "../../api/enquiries/list";
import detailHandler from "../../api/enquiries/detail";
import updateHandler from "../../api/enquiries/update";
import mergeHandler from "../../api/enquiries/merge-duplicate";
import exportHandler from "../../api/enquiries/export";
import adminUsersHandler from "../../api/admin/users";

function createReqRes(options: {
  method?: string;
  token?: string;
  body?: unknown;
  query?: Record<string, string>;
  ip?: string;
}) {
  const headers: Record<string, string> = {};
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`;
  }
  const req = {
    method: options.method || "GET",
    headers,
    body: options.body ?? {},
    query: options.query ?? {},
    socket: { remoteAddress: options.ip || "127.0.0.1" },
  } as unknown as VercelRequest;

  const responseHeaders: Record<string, string> = {};
  let statusCode = 200;
  let jsonPayload: unknown = null;
  let binaryPayload: Buffer | null = null;

  const res = {
    setHeader(k: string, v: string) {
      responseHeaders[k.toLowerCase()] = v;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      jsonPayload = data;
      return res;
    },
    send(data: Buffer) {
      binaryPayload = data;
      return res;
    },
  } as unknown as VercelResponse;

  return {
    req,
    res,
    getStatus: () => statusCode,
    getJson: () => jsonPayload as Record<string, unknown>,
    getBinary: () => binaryPayload,
    getHeaders: () => responseHeaders,
  };
}

describe("Server-Side Authorization, Enquiry Workflow & Security Controls", () => {
  beforeEach(() => {
    store.users = {
      admin_1: {
        uid: "admin_1",
        email: "admin@thiruvalluvarvidhyashram.school",
        displayName: "Principal Admin",
        role: "admin",
        disabled: false,
        emailVerified: true,
        mfaEnrolled: true,
      },
      admin_unverified: {
        uid: "admin_unverified",
        email: "admin2@thiruvalluvarvidhyashram.school",
        displayName: "Unverified Admin",
        role: "admin",
        disabled: false,
        emailVerified: false,
        mfaEnrolled: true,
      },
      staff_1: {
        uid: "staff_1",
        email: "counselor@thiruvalluvarvidhyashram.school",
        displayName: "Admissions Staff",
        role: "staff",
        disabled: false,
        emailVerified: false,
        mfaEnrolled: false,
      },
    };
    store.enquiries = {};
    store.enquiry_activity = {};
    store.duplicate_reviews = {};
    store.system_settings = {};
    store.rate_limits = {};

    authUsers.clear();
    tokens.clear();

    const adminFull: MockTokenRecord = {
      uid: "admin_1",
      email: "admin@thiruvalluvarvidhyashram.school",
      role: "admin",
      emailVerified: true,
      disabled: false,
      mfaEnrolled: true,
      secondFactor: "totp",
    };
    const adminNoMfa: MockTokenRecord = { ...adminFull, secondFactor: null };
    const adminUnverified: MockTokenRecord = {
      uid: "admin_unverified",
      email: "admin2@thiruvalluvarvidhyashram.school",
      role: "admin",
      emailVerified: false,
      disabled: false,
      mfaEnrolled: true,
      secondFactor: "totp",
    };
    const staffValid: MockTokenRecord = {
      uid: "staff_1",
      email: "counselor@thiruvalluvarvidhyashram.school",
      role: "staff",
      emailVerified: false,
      disabled: false,
      mfaEnrolled: false,
      secondFactor: null,
    };

    authUsers.set("admin_1", adminFull);
    authUsers.set("admin_unverified", adminUnverified);
    authUsers.set("staff_1", staffValid);
    tokens.set("tok_admin_mfa", adminFull);
    tokens.set("tok_admin_nomfa", adminNoMfa);
    tokens.set("tok_admin_unverified", adminUnverified);
    tokens.set("tok_staff", staffValid);
  });

  it("blocks unauthenticated requests and enforces Admin verified email + MFA", async () => {
    const unauth = createReqRes({ method: "GET" });
    await listHandler(unauth.req, unauth.res);
    expect(unauth.getStatus()).toBe(401);

    const adminNoMfa = createReqRes({ method: "GET", token: "tok_admin_nomfa" });
    await listHandler(adminNoMfa.req, adminNoMfa.res);
    expect(adminNoMfa.getStatus()).toBe(403);
    expect(adminNoMfa.getJson().error).toBe("ADMIN_MFA_REQUIRED");

    const adminUnverified = createReqRes({ method: "GET", token: "tok_admin_unverified" });
    await listHandler(adminUnverified.req, adminUnverified.res);
    expect(adminUnverified.getStatus()).toBe(403);
    expect(adminUnverified.getJson().error).toBe("ADMIN_EMAIL_UNVERIFIED");
  });

  it("enforces IP rate limiting on public enquiry submissions", async () => {
    for (let i = 0; i < 5; i++) {
      const okAttempt = createReqRes({
        method: "POST",
        ip: "198.51.100.44",
        body: {
          guardianName: `Parent ${i}`,
          mobileNumber: `987654321${i}`,
          classApplyingFor: "Class I",
          academicYear: "2026–2027",
          message: "Admission enquiry rate limit test message.",
          privacyConsent: true,
          source: "CONTACT_PAGE",
        },
      });
      await submitHandler(okAttempt.req, okAttempt.res);
      expect(okAttempt.getStatus()).toBe(201);
    }

    const blockedAttempt = createReqRes({
      method: "POST",
      ip: "198.51.100.44",
      body: {
        guardianName: "Parent 6",
        mobileNumber: "9876543219",
        classApplyingFor: "Class I",
        academicYear: "2026–2027",
        message: "Sixth submission in burst window.",
        privacyConsent: true,
        source: "CONTACT_PAGE",
      },
    });
    await submitHandler(blockedAttempt.req, blockedAttempt.res);
    expect(blockedAttempt.getStatus()).toBe(429);
  });

  it("detects duplicates without auto-merging, restricts staff permissions, logs immutable history, and supports Admin merge/delete/export", async () => {
    const s1 = createReqRes({
      method: "POST",
      ip: "10.0.0.1",
      body: {
        guardianName: "Karthik Subramanian",
        mobileNumber: "9876543210",
        classApplyingFor: "Class VI",
        academicYear: "2026–2027",
        message: "Enquiring about Class VI admission and Robotics lab.",
        privacyConsent: true,
        source: "CONTACT_PAGE",
      },
    });
    await submitHandler(s1.req, s1.res);
    expect(s1.getStatus()).toBe(201);
    const id1 = String(s1.getJson().enquiryId);

    const s2 = createReqRes({
      method: "POST",
      ip: "10.0.0.2",
      body: {
        guardianName: "Karthik S",
        mobileNumber: "+91 98765 43210",
        classApplyingFor: "Class VI",
        academicYear: "2026–2027",
        message: "Following up on Class VI campus visit request.",
        privacyConsent: true,
        source: "HOMEPAGE_SECTION",
      },
    });
    await submitHandler(s2.req, s2.res);
    expect(s2.getStatus()).toBe(201);
    expect(s2.getJson().possibleDuplicateDetected).toBe(true);
    const id2 = String(s2.getJson().enquiryId);

    expect(Object.keys(store.enquiries)).toHaveLength(2);
    expect(Object.keys(store.duplicate_reviews)).toHaveLength(1);
    const reviewId = Object.keys(store.duplicate_reviews)[0];

    // Staff CAN add remark & view active detail
    const staffRemark = createReqRes({
      method: "POST",
      token: "tok_staff",
      body: { enquiryId: id1, action: "ADD_REMARK", remark: "Called parent; tour requested" },
    });
    await updateHandler(staffRemark.req, staffRemark.res);
    expect(staffRemark.getStatus()).toBe(200);

    const staffDetail = createReqRes({
      method: "GET",
      token: "tok_staff",
      query: { id: id1 },
    });
    await detailHandler(staffDetail.req, staffDetail.res);
    expect(staffDetail.getStatus()).toBe(200);
    expect((staffDetail.getJson().activities as unknown[]).length).toBeGreaterThanOrEqual(2);

    // Staff CANNOT change status, edit details, manage follow-up dates, soft delete, merge, or export
    for (const restrictedAction of [
      { enquiryId: id1, action: "UPDATE_STATUS", status: "CONTACTED" },
      { enquiryId: id1, action: "UPDATE_FOLLOW_UP", followUpDate: "2026-12-20" },
      {
        enquiryId: id1,
        action: "EDIT_DETAILS",
        guardianName: "Tamper",
        mobileNumber: "9876543210",
        classApplyingFor: "Class VI",
        academicYear: "2026–2027",
        message: "Attempted staff detail edit",
      },
      { enquiryId: id1, action: "SOFT_DELETE" },
      { enquiryId: id1, action: "RESTORE" },
      { enquiryId: id1, action: "PERMANENT_DELETE", confirmPermanentDelete: true },
    ]) {
      const attempt = createReqRes({
        method: "POST",
        token: "tok_staff",
        body: restrictedAction,
      });
      await updateHandler(attempt.req, attempt.res);
      expect(attempt.getStatus()).toBe(403);
    }

    const staffMerge = createReqRes({
      method: "POST",
      token: "tok_staff",
      body: { reviewId, decision: "APPROVE_MERGE", resolutionNotes: "Try bypass" },
    });
    await mergeHandler(staffMerge.req, staffMerge.res);
    expect(staffMerge.getStatus()).toBe(403);

    const staffExport = createReqRes({ method: "GET", token: "tok_staff" });
    await exportHandler(staffExport.req, staffExport.res);
    expect(staffExport.getStatus()).toBe(403);

    // Admin approves merge -> preserves BOTH original enquiry records and IDs
    const adminMerge = createReqRes({
      method: "POST",
      token: "tok_admin_mfa",
      body: { reviewId, decision: "APPROVE_MERGE", resolutionNotes: "Same guardian" },
    });
    await mergeHandler(adminMerge.req, adminMerge.res);
    expect(adminMerge.getStatus()).toBe(200);
    expect(store.enquiries[id1]).toBeDefined();
    expect(store.enquiries[id2]).toBeDefined();
    expect(store.enquiries[id2].mergedIntoId).toBe(id1);

    // Instant permanent delete without soft-delete is blocked
    const instantHardDelete = createReqRes({
      method: "POST",
      token: "tok_admin_mfa",
      body: { enquiryId: id2, action: "PERMANENT_DELETE", confirmPermanentDelete: true },
    });
    await updateHandler(instantHardDelete.req, instantHardDelete.res);
    expect(instantHardDelete.getStatus()).toBe(400);

    // Admin soft-deletes -> Staff cannot view -> Admin restores -> Admin soft-deletes & permanently deletes
    const adminSoftDel = createReqRes({
      method: "POST",
      token: "tok_admin_mfa",
      body: { enquiryId: id2, action: "SOFT_DELETE" },
    });
    await updateHandler(adminSoftDel.req, adminSoftDel.res);
    expect(adminSoftDel.getStatus()).toBe(200);

    const staffDeletedList = createReqRes({
      method: "GET",
      token: "tok_staff",
      query: { includeDeleted: "true" },
    });
    await listHandler(staffDeletedList.req, staffDeletedList.res);
    expect(staffDeletedList.getStatus()).toBe(403);

    const adminRestore = createReqRes({
      method: "POST",
      token: "tok_admin_mfa",
      body: { enquiryId: id2, action: "RESTORE" },
    });
    await updateHandler(adminRestore.req, adminRestore.res);
    expect(adminRestore.getStatus()).toBe(200);
    expect(store.enquiries[id2].isDeleted).toBe(false);

    // Admin Excel export generates a valid .xlsx binary
    const adminExport = createReqRes({
      method: "GET",
      token: "tok_admin_mfa",
      query: { includeDeleted: "false" },
    });
    await exportHandler(adminExport.req, adminExport.res);
    expect(adminExport.getStatus()).toBe(200);
    const buf = adminExport.getBinary();
    expect(buf).not.toBeNull();
    expect(buf!.subarray(0, 2).toString("utf8")).toBe("PK");
  });

  it("allows Admin to create, disable, reset password, and delete staff accounts without storing plaintext passwords", async () => {
    const createStaff = createReqRes({
      method: "POST",
      token: "tok_admin_mfa",
      body: {
        email: "newstaff@thiruvalluvarvidhyashram.school",
        displayName: "New Admissions Staff",
        initialPassword: "SchoolStaff2026!",
      },
    });
    await adminUsersHandler(createStaff.req, createStaff.res);
    expect(createStaff.getStatus()).toBe(201);
    const newUid = String(createStaff.getJson().uid);

    const storedProfile = store.users[newUid];
    expect(storedProfile).toBeDefined();
    expect(JSON.stringify(storedProfile)).not.toContain("SchoolStaff2026!");

    const staffAttempt = createReqRes({ method: "GET", token: "tok_staff" });
    await adminUsersHandler(staffAttempt.req, staffAttempt.res);
    expect(staffAttempt.getStatus()).toBe(403);

    const disableRes = createReqRes({
      method: "PATCH",
      token: "tok_admin_mfa",
      body: { action: "TOGGLE_DISABLED", uid: newUid, disabled: true },
    });
    await adminUsersHandler(disableRes.req, disableRes.res);
    expect(disableRes.getStatus()).toBe(200);
    expect(store.users[newUid].disabled).toBe(true);

    const resetPw = createReqRes({
      method: "PATCH",
      token: "tok_admin_mfa",
      body: { action: "RESET_PASSWORD", uid: newUid, newPassword: "UpdatedStaff2026!" },
    });
    await adminUsersHandler(resetPw.req, resetPw.res);
    expect(resetPw.getStatus()).toBe(200);

    const deleteRes = createReqRes({
      method: "DELETE",
      token: "tok_admin_mfa",
      query: { uid: newUid },
    });
    await adminUsersHandler(deleteRes.req, deleteRes.res);
    expect(deleteRes.getStatus()).toBe(200);
    expect(store.users[newUid]).toBeUndefined();
  });
});
