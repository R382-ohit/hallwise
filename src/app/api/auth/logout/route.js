import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/session";

export async function POST(request) {
  try {
    await deleteSession();
  } catch (error) {
    console.error("Logout failed", error);
  }

  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
