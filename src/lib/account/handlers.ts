import { AccountDeleteSchema, ProfileUpdateSchema, type ProfileUpdateInput } from "../auth/schemas.ts";
import type { Profile } from "../supabase/types.ts";

export const MAX_JSON_BODY_BYTES = 32 * 1024;

export type JsonBodyParseResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; body: ApiErrorBody };

/**
 * Parses a raw request text payload with an enforced byte-size cap (default 32 KB).
 */
export function parseJsonBodyWithLimit(
  rawText: string,
  maxBytes = MAX_JSON_BODY_BYTES
): JsonBodyParseResult {
  if (new TextEncoder().encode(rawText).length > maxBytes) {
    return {
      ok: false,
      status: 413,
      body: {
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body exceeds 32 KB limit.",
        },
      },
    };
  }

  try {
    const parsed = rawText ? (JSON.parse(rawText) as unknown) : {};
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      status: 400,
      body: {
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      },
    };
  }
}

export interface AuthenticatedUser {
  id: string;
  email?: string | null;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}

export interface HandlerResult<T> {
  status: number;
  body: T | ApiErrorBody;
}

export interface PatchMeDeps {
  getUser: () => Promise<AuthenticatedUser | null>;
  updateProfile: (
    userId: string,
    updates: ProfileUpdateInput
  ) => Promise<{ profile: Profile | null; errorCode?: string; errorMessage?: string }>;
}

export interface AccountExportDeps {
  getUser: () => Promise<AuthenticatedUser | null>;
  getProfile: (userId: string) => Promise<Profile | null>;
}

export interface AccountDeleteDeps {
  getUser: () => Promise<AuthenticatedUser | null>;
  isAdminConfigured: () => boolean;
  deleteAuthUser: (userId: string) => Promise<{ ok: boolean; errorMessage?: string }>;
  signOut: () => Promise<void>;
}

export async function handlePatchMe(
  deps: PatchMeDeps,
  rawBody: unknown
): Promise<HandlerResult<{ profile: Profile }>> {
  const user = await deps.getUser();
  if (!user) {
    return {
      status: 401,
      body: {
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication is required.",
        },
      },
    };
  }

  const parsed = ProfileUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message ?? "Invalid profile update payload.",
        },
      },
    };
  }

  const result = await deps.updateProfile(user.id, parsed.data);
  if (!result.profile) {
    if (result.errorCode === "23505") {
      return {
        status: 409,
        body: {
          error: {
            code: "DISPLAY_NAME_TAKEN",
            message: "That display name is already in use.",
          },
        },
      };
    }

    return {
      status: 500,
      body: {
        error: {
          code: "UPDATE_FAILED",
          message: result.errorMessage ?? "Unable to update profile.",
        },
      },
    };
  }

  return {
    status: 200,
    body: { profile: result.profile },
  };
}

export interface AccountExportPayload {
  exportedAt: string;
  schemaVersion: string;
  user: {
    id: string;
    email: string | null;
  };
  profile: Profile;
  notices: {
    consentRecords: string;
    phase7Data: string;
  };
}

export async function handleAccountExport(
  deps: AccountExportDeps
): Promise<HandlerResult<AccountExportPayload>> {
  const user = await deps.getUser();
  if (!user) {
    return {
      status: 401,
      body: {
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication is required.",
        },
      },
    };
  }

  const profile = await deps.getProfile(user.id);
  if (!profile) {
    return {
      status: 404,
      body: {
        error: {
          code: "PROFILE_NOT_FOUND",
          message: "User profile record was not found.",
        },
      },
    };
  }

  return {
    status: 200,
    body: {
      exportedAt: new Date().toISOString(),
      schemaVersion: "1.0-phase6c",
      user: {
        id: user.id,
        email: user.email ?? null,
      },
      profile,
      notices: {
        consentRecords: "consent_records table is not yet implemented (pending Decision D1).",
        phase7Data:
          "Phase 7 progress tables (attempts, submissions, lesson_progress, xp_events, activity_days, user_badges) are not yet implemented.",
      },
    },
  };
}

export async function handleAccountDelete(
  deps: AccountDeleteDeps,
  rawBody: unknown
): Promise<HandlerResult<{ deleted: true; sessionInvalidated: boolean }>> {
  const user = await deps.getUser();
  if (!user) {
    return {
      status: 401,
      body: {
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication is required.",
        },
      },
    };
  }

  const parsed = AccountDeleteSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Explicit confirmation (confirm: true) is required.",
        },
      },
    };
  }

  if (!deps.isAdminConfigured()) {
    return {
      status: 503,
      body: {
        error: {
          code: "ACCOUNT_DELETION_UNAVAILABLE",
          message:
            "Account deletion is unavailable in this environment because server admin credentials are not configured.",
        },
      },
    };
  }

  const delResult = await deps.deleteAuthUser(user.id);
  if (!delResult.ok) {
    return {
      status: 500,
      body: {
        error: {
          code: "DELETE_FAILED",
          message: delResult.errorMessage ?? "Failed to delete user account.",
        },
      },
    };
  }

  let sessionInvalidated = true;
  try {
    await deps.signOut();
  } catch {
    sessionInvalidated = false;
  }

  return {
    status: 200,
    body: { deleted: true, sessionInvalidated },
  };
}

export function handleHealthCheck(): {
  status: number;
  body: { ok: true };
  headers: Record<string, string>;
} {
  return {
    status: 200,
    body: { ok: true },
    headers: {
      "Cache-Control": "no-store",
    },
  };
}
