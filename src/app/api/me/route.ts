import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server.ts";
import {
  handlePatchMe,
  parseJsonBodyWithLimit,
} from "../../../lib/account/handlers.ts";
import type { Profile } from "../../../lib/supabase/types.ts";

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const rawText = await request.text();
  const parsedJson = parseJsonBodyWithLimit(rawText);
  if (!parsedJson.ok) {
    return NextResponse.json(parsedJson.body, {
      status: parsedJson.status,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const supabase = await createClient();

  const result = await handlePatchMe(
    {
      getUser: async () => {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) return null;
        return { id: data.user.id, email: data.user.email };
      },
      updateProfile: async (userId, updates) => {
        const { data, error } = await supabase
          .from("profiles")
          .update(updates)
          .eq("id", userId)
          .select("*")
          .single();

        if (error || !data) {
          return {
            profile: null,
            errorCode: error?.code,
            errorMessage: error?.message,
          };
        }

        return { profile: data as unknown as Profile };
      },
    },
    parsedJson.data
  );

  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}

