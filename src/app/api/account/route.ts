import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server.ts";
import { createAdminClient } from "../../../lib/supabase/admin.ts";
import {
  handleAccountDelete,
  parseJsonBodyWithLimit,
} from "../../../lib/account/handlers.ts";

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const rawText = await request.text();
  const parsedJson = parseJsonBodyWithLimit(rawText);
  if (!parsedJson.ok) {
    return NextResponse.json(parsedJson.body, {
      status: parsedJson.status,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const supabase = await createClient();
  const admin = createAdminClient();

  const result = await handleAccountDelete(
    {
      getUser: async () => {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) return null;
        return { id: data.user.id, email: data.user.email };
      },
      isAdminConfigured: () => admin !== null,
      deleteAuthUser: async (userId) => {
        if (!admin) {
          return { ok: false, errorMessage: "Admin client unavailable." };
        }
        const { error } = await admin.auth.admin.deleteUser(userId);
        if (error) {
          return { ok: false, errorMessage: error.message };
        }
        return { ok: true };
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    },
    parsedJson.data
  );

  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}

