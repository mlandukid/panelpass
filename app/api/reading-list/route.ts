import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ReadingStatus } from "@/lib/types";

const VALID_STATUSES: ReadingStatus[] = ["want_to_read", "currently_reading", "read", "dropped"];

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { comic_id, status } = body;

    if (!comic_id) {
      return NextResponse.json({ error: "comic_id is required" }, { status: 400 });
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `status must be one of: ${VALID_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("reading_list")
      .upsert(
        { user_id: user.id, comic_id, status },
        { onConflict: "user_id,comic_id" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update total_comics_read if status is "read"
    if (status === "read") {
      const { data: readCount } = await supabase
        .from("reading_list")
        .select("id", { count: "exact" })
        .eq("user_id", user.id)
        .eq("status", "read");

      await supabase
        .from("profiles")
        .update({ total_comics_read: readCount?.length || 0 })
        .eq("id", user.id);
    }

    return NextResponse.json({ entry: data }, { status: 200 });
  } catch (err) {
    console.error("Reading list route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { comic_id } = body;

    if (!comic_id) {
      return NextResponse.json({ error: "comic_id is required" }, { status: 400 });
    }

    const { error } = await supabase
      .from("reading_list")
      .delete()
      .eq("user_id", user.id)
      .eq("comic_id", comic_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Reading list delete error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const status = searchParams.get("status") as ReadingStatus | null;
    const limit = parseInt(searchParams.get("limit") || "20");
    const page = parseInt(searchParams.get("page") || "1");
    const offset = (page - 1) * limit;

    let query = supabase
      .from("reading_list")
      .select(`
        *,
        comics (
          id, title, issue_number, series_name, cover_url, avg_rating, genres,
          publishers (name)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status && VALID_STATUSES.includes(status)) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ entries: data || [] });
  } catch (err) {
    console.error("Get reading list error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
