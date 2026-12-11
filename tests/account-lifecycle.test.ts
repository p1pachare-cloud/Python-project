import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  AccountDeleteSchema,
  PasswordResetRequestSchema,
  PasswordUpdateSchema,
  ProfileUpdateSchema,
} from "../src/lib/auth/schemas.ts";
import {
  handleAccountDelete,
  handleAccountExport,
  handleHealthCheck,
  handlePatchMe,
  MAX_JSON_BODY_BYTES,
  parseJsonBodyWithLimit,
} from "../src/lib/account/handlers.ts";
import {
  buildPasswordResetRedirectUrl,
  classifyPasswordResetError,
} from "../src/lib/auth/resetHelpers.ts";
import { createAdminClient } from "../src/lib/supabase/admin.ts";
import type { Profile } from "../src/lib/supabase/types.ts";

const SAMPLE_PROFILE: Profile = {
  id: "11111111-1111-1111-1111-111111111111",
  display_name: "Swift_Fox_0042",
  avatar_id: "default_coder",
  timezone: "UTC",
  age_band: "adult",
  created_at: "2026-10-31T00:00:00.000Z",
  updated_at: "2026-10-31T00:00:00.000Z",
};

describe("Phase 6C.3 Account Lifecycle Schemas", () => {
  it("validates PasswordResetRequestSchema", () => {
    assert.equal(PasswordResetRequestSchema.safeParse({ email: "learner@example.com" }).success, true);
    assert.equal(PasswordResetRequestSchema.safeParse({ email: "not-an-email" }).success, false);
  });

  it("validates PasswordUpdateSchema matching and byte limits", () => {
    assert.equal(
      PasswordUpdateSchema.safeParse({
        password: "StrongPassword123",
        confirmPassword: "StrongPassword123",
      }).success,
      true
    );
    assert.equal(
      PasswordUpdateSchema.safeParse({
        password: "StrongPassword123",
        confirmPassword: "DifferentPassword",
      }).success,
      false
    );
    assert.equal(
      PasswordUpdateSchema.safeParse({
        password: "short",
        confirmPassword: "short",
      }).success,
      false
    );
  });

  it("validates ProfileUpdateSchema and strictly rejects age_band or unknown fields", () => {
    assert.equal(
      ProfileUpdateSchema.safeParse({ display_name: "Clever_Owl_99" }).success,
      true
    );
    assert.equal(ProfileUpdateSchema.safeParse({}).success, false);
    assert.equal(
      ProfileUpdateSchema.safeParse({ display_name: "Clever_Owl_99", age_band: "minor" }).success,
      false
    );
    assert.equal(
      ProfileUpdateSchema.safeParse({ id: "22222222-2222-2222-2222-222222222222" }).success,
      false
    );
  });

  it("validates AccountDeleteSchema", () => {
    assert.equal(AccountDeleteSchema.safeParse({ confirm: true }).success, true);
    assert.equal(AccountDeleteSchema.safeParse({ confirm: false }).success, false);
    assert.equal(AccountDeleteSchema.safeParse({}).success, false);
  });
});

describe("PATCH /api/me Handler", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await handlePatchMe(
      {
        getUser: async () => null,
        updateProfile: async () => ({ profile: SAMPLE_PROFILE }),
      },
      { display_name: "New_Name_1" }
    );
    assert.equal(res.status, 401);
  });

  it("rejects age_band tampering with 400 and never calls updateProfile", async () => {
    let called = false;
    const res = await handlePatchMe(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        updateProfile: async () => {
          called = true;
          return { profile: SAMPLE_PROFILE };
        },
      },
      { display_name: "New_Name_1", age_band: "minor" }
    );
    assert.equal(res.status, 400);
    assert.equal(called, false);
  });

  it("returns 409 on display_name unique constraint conflict", async () => {
    const res = await handlePatchMe(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        updateProfile: async () => ({ profile: null, errorCode: "23505" }),
      },
      { display_name: "Taken_Name" }
    );
    assert.equal(res.status, 409);
  });

  it("updates only authenticated user's profile on valid payload", async () => {
    let updatedUserId: string | null = null;
    const res = await handlePatchMe(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        updateProfile: async (userId, updates) => {
          updatedUserId = userId;
          return {
            profile: {
              ...SAMPLE_PROFILE,
              ...updates,
            },
          };
        },
      },
      { display_name: "Agile_Lynx_77", timezone: "Asia/Kolkata" }
    );
    assert.equal(res.status, 200);
    assert.equal(updatedUserId, SAMPLE_PROFILE.id);
    assert.ok("profile" in res.body);
    assert.equal(res.body.profile.display_name, "Agile_Lynx_77");
  });
});

describe("POST /api/account/export Handler", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await handleAccountExport({
      getUser: async () => null,
      getProfile: async () => SAMPLE_PROFILE,
    });
    assert.equal(res.status, 401);
  });

  it("returns profile export with honest Phase 6/7 notices", async () => {
    const res = await handleAccountExport({
      getUser: async () => ({ id: SAMPLE_PROFILE.id, email: "learner@example.com" }),
      getProfile: async () => SAMPLE_PROFILE,
    });
    assert.equal(res.status, 200);
    assert.ok("profile" in res.body);
    assert.equal(res.body.user.id, SAMPLE_PROFILE.id);
    assert.equal(res.body.profile.display_name, SAMPLE_PROFILE.display_name);
    assert.ok(res.body.notices.consentRecords.includes("pending Decision D1"));
  });
});

describe("DELETE /api/account Handler", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await handleAccountDelete(
      {
        getUser: async () => null,
        isAdminConfigured: () => true,
        deleteAuthUser: async () => ({ ok: true }),
        signOut: async () => {},
      },
      { confirm: true }
    );
    assert.equal(res.status, 401);
  });

  it("rejects missing confirmation with 400", async () => {
    const res = await handleAccountDelete(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        isAdminConfigured: () => true,
        deleteAuthUser: async () => ({ ok: true }),
        signOut: async () => {},
      },
      { confirm: false }
    );
    assert.equal(res.status, 400);
  });

  it("fails closed with 503 when admin credentials are unavailable and does not sign out", async () => {
    let signedOut = false;
    const res = await handleAccountDelete(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        isAdminConfigured: () => false,
        deleteAuthUser: async () => ({ ok: true }),
        signOut: async () => {
          signedOut = true;
        },
      },
      { confirm: true }
    );
    assert.equal(res.status, 503);
    assert.equal(signedOut, false);
  });

  it("returns 500 on deletion failure and does not sign out", async () => {
    let signedOut = false;
    const res = await handleAccountDelete(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        isAdminConfigured: () => true,
        deleteAuthUser: async () => ({ ok: false, errorMessage: "DB failure" }),
        signOut: async () => {
          signedOut = true;
        },
      },
      { confirm: true }
    );
    assert.equal(res.status, 500);
    assert.equal(signedOut, false);
  });

  it("deletes user and invalidates session on success", async () => {
    let deletedId: string | null = null;
    let signedOut = false;
    const res = await handleAccountDelete(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        isAdminConfigured: () => true,
        deleteAuthUser: async (id) => {
          deletedId = id;
          return { ok: true };
        },
        signOut: async () => {
          signedOut = true;
        },
      },
      { confirm: true }
    );
    assert.equal(res.status, 200);
    assert.equal(deletedId, SAMPLE_PROFILE.id);
    assert.equal(signedOut, true);
    assert.deepEqual(res.body, { deleted: true, sessionInvalidated: true });
  });

  it("reports successful deletion even when session cleanup throws", async () => {
    const res = await handleAccountDelete(
      {
        getUser: async () => ({ id: SAMPLE_PROFILE.id }),
        isAdminConfigured: () => true,
        deleteAuthUser: async () => ({ ok: true }),
        signOut: async () => {
          throw new Error("Cookie store unavailable");
        },
      },
      { confirm: true }
    );
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { deleted: true, sessionInvalidated: false });
  });
});

describe("JSON Body Size & Malformed Payload Enforcement", () => {
  it("returns 413 for oversized request bodies exceeding 32 KB", () => {
    const oversized = JSON.stringify({ confirm: true, pad: "x".repeat(MAX_JSON_BODY_BYTES + 10) });
    const res = parseJsonBodyWithLimit(oversized);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 413);
      assert.equal(res.body.error.code, "PAYLOAD_TOO_LARGE");
    }
  });

  it("returns 400 for malformed JSON payloads", () => {
    const res = parseJsonBodyWithLimit("{ not valid json");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, "INVALID_JSON");
    }
  });
});

describe("Password Reset Hardening", () => {
  it("builds recovery redirect URL from validated NEXT_PUBLIC_APP_URL", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const prevApp = process.env.NEXT_PUBLIC_APP_URL;

    process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
    process.env.NEXT_PUBLIC_APP_URL = "https://pyquest.example/subpath";

    try {
      const redirectTo = buildPasswordResetRedirectUrl();
      assert.equal(
        redirectTo,
        "https://pyquest.example/auth/callback?next=%2Freset%3Fmode%3Dupdate"
      );
      assert.throws(() => buildPasswordResetRedirectUrl("not-a-valid-url"));
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevKey;
      if (prevApp === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
      else process.env.NEXT_PUBLIC_APP_URL = prevApp;
    }
  });

  it("surfaces generic retry message for rate limits and 5xx outages without enumerating accounts", () => {
    const rateLimited = classifyPasswordResetError({
      status: 429,
      code: "over_email_send_rate_limit",
      message: "Email rate limit exceeded",
    });
    assert.equal(rateLimited.shouldShowRetryError, true);
    assert.ok(rateLimited.message);

    const outage = classifyPasswordResetError({
      status: 503,
      message: "Service unavailable",
    });
    assert.equal(outage.shouldShowRetryError, true);

    const unknownUser = classifyPasswordResetError({
      status: 400,
      message: "User not found",
    });
    assert.equal(unknownUser.shouldShowRetryError, false);
  });
});

describe("Server-Only Supabase Admin Protection", () => {
  it("fails closed with null when SUPABASE_SERVICE_ROLE_KEY is missing on server", () => {
    const prev = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      assert.equal(createAdminClient(), null);
    } finally {
      if (prev !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prev;
    }
  });

  it("throws immediately if invoked in a browser context", () => {
    const originalWindow = (globalThis as unknown as { window?: unknown }).window;
    (globalThis as unknown as { window: unknown }).window = {};
    try {
      assert.throws(() => createAdminClient(), /browser context/i);
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as unknown as { window?: unknown }).window;
      } else {
        (globalThis as unknown as { window: unknown }).window = originalWindow;
      }
    }
  });
});

describe("Health & Signout Security", () => {
  it("GET /api/health handler returns minimal ok payload with no-store header", () => {
    const res = handleHealthCheck();
    assert.equal(res.status, 200);
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.deepEqual(res.body, { ok: true });
  });

  it("signout route exposes POST only and does not expose GET", () => {
    const signoutPath = path.join(process.cwd(), "src", "app", "auth", "signout", "route.ts");
    const source = fs.readFileSync(signoutPath, "utf-8");
    assert.match(source, /export\s+async\s+function\s+POST\s*\(/);
    assert.equal(/export\s+(async\s+)?function\s+GET\b/.test(source), false);
  });
});
