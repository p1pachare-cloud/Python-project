import { z } from "zod";

/**
 * Display name format rule:
 * 3 to 24 characters, alphanumeric and underscores only.
 */
export const DISPLAY_NAME_REGEX = /^[A-Za-z0-9_]{3,24}$/;

export const DisplayNameSchema = z
  .string({ message: "Display name must be a string." })
  .trim()
  .min(3, "Display name must be at least 3 characters.")
  .max(24, "Display name cannot exceed 24 characters.")
  .regex(
    DISPLAY_NAME_REGEX,
    "Display name can only contain letters, numbers, and underscores."
  );

/**
 * Contractual self-declaration of majority.
 * In accordance with Decision D1, cloud registration requires an explicit declaration of 18+.
 * Note: This is an application contractual gate, not verified age assurance.
 */
export const AgeDeclarationSchema = z.literal("18+", {
  message: "PyQuest Cloud Accounts currently require an explicit 18+ declaration.",
});

export const AvatarIdBaseSchema = z
  .string({ message: "Avatar ID must be a string." })
  .trim()
  .regex(/^[a-z0-9_-]{3,32}$/, "Avatar ID must be 3-32 characters (lowercase alphanumeric, dash, underscore).");

export const AvatarIdSchema = AvatarIdBaseSchema.default("default_coder");

export const TimezoneBaseSchema = z
  .string({ message: "Timezone must be a string." })
  .trim()
  .regex(/^[A-Za-z0-9_\/+]{2,64}$/, "Timezone must be a valid IANA timezone string.");

export const TimezoneSchema = TimezoneBaseSchema.default("UTC");

/**
 * Signup metadata schema passed into Supabase GoTrue raw_user_meta_data.
 */
export const SignupMetadataSchema = z.object({
  age_declaration: AgeDeclarationSchema,
  display_name: DisplayNameSchema.optional(),
  avatar_id: AvatarIdSchema.optional(),
  timezone: TimezoneSchema.optional(),
});

export type SignupMetadata = z.infer<typeof SignupMetadataSchema>;

export const PasswordSchema = z
  .string({ message: "Password is required." })
  .min(8, "Password must be at least 8 characters.")
  .refine(
    (pw) => new TextEncoder().encode(pw).length <= 72,
    "Password cannot exceed 72 UTF-8 bytes."
  );

export const EmailSchema = z
  .string({ message: "Email is required." })
  .trim()
  .email("Please provide a valid email address.");

/**
 * Login credentials schema for email/password authentication.
 */
export const LoginCredentialsSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
});

export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;

/**
 * Password reset request schema.
 */
export const PasswordResetRequestSchema = z.object({
  email: EmailSchema,
});

/**
 * Password update schema for recovery flow.
 */
export const PasswordUpdateSchema = z
  .object({
    password: PasswordSchema,
    confirmPassword: z.string({ message: "Please confirm your password." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

/**
 * Profile update schema for PATCH /api/me.
 * Strictly rejects unknown fields such as age_band.
 */
export const ProfileUpdateSchema = z
  .object({
    display_name: DisplayNameSchema.optional(),
    avatar_id: AvatarIdBaseSchema.optional(),
    timezone: TimezoneBaseSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.display_name !== undefined ||
      data.avatar_id !== undefined ||
      data.timezone !== undefined,
    {
      message: "At least one updatable field (display_name, avatar_id, timezone) is required.",
    }
  );

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

/**
 * Account deletion confirmation schema for DELETE /api/account.
 */
export const AccountDeleteSchema = z
  .object({
    confirm: z.literal(true, {
      message: "Explicit confirmation (confirm: true) is required to delete your account.",
    }),
  })
  .strict();
