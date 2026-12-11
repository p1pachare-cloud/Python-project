import { NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase/server.ts";
import { handleAccountExport } from "../../../../lib/account/handlers.ts";
import type { Profile } from "../../../../lib/supabase/types.ts";

export async function POST(): Promise<NextResponse> {
  const supabase = await createClient();

  const result = await handleAccountExport({
    getUser: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      return { id: data.user.id, email: data.user.email };
    },
    getProfile: async (userId) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !data) return null;
      return data as unknown as Profile;
    },
  });

  if (result.status !== 200) {
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new NextResponse(JSON.stringify(result.body, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pyquest-account-export.json"',
      "Cache-Control": "no-store",
    },
  });
}

