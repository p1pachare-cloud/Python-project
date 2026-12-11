import { NextResponse } from "next/server";
import { handleHealthCheck } from "../../../lib/account/handlers.ts";

/**
 * Public Health Check Endpoint (GET /api/health)
 * Returns minimal non-sensitive status without exposing env vars or internal details.
 */
export async function GET(): Promise<NextResponse> {
  const health = handleHealthCheck();
  return NextResponse.json(health.body, {
    status: health.status,
    headers: health.headers,
  });
}
