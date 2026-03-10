import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { comic_id, rating, review_text, review_contains_spoilers } = body;

    if (!comic_id || !rating) {
      return NextResponse.json({ error: "comic_id and rating are required" }, { status: 400 });
    }

    if (rating < 0.5 || rating > 5.0) {
      return NextResponse.json({ error: "Rating must be between 0.5 and 5.0" }, { status: 400 });
    }

    // Validate rating is in 0.5 increments
    if ((rating * 2) % 1 !== 0) {
      return NextResponse.json({ error: "Rating must be in 0.5 increments" }, { status: 400 });
    }

    // Upsert rating
    const { data: ratingData, error: ratingError } = await supabase
      .from("ratings")
      .upsert(
        {
          user_id: user.id,
          comic_id,
          rating,
          review_text: review_text || null,
          review_contains_spoilers: review_contains_spoilers || false,
        },
        { onConflict: "user_id,comic_id" }
      )
      .select()
      .single();

    if (ratingError) {
      console.error("Rating upsert error:", ratingError);
      return NextResponse.json({ error: ratingError.message }, { status: 500 });
    }

    // Update the comic's avg_rating and total_ratings
    const { data: allRatings } = await supabase
      .from("ratings")
      .select("rating")
      .eq("comic_id", comic_id);

    if (allRatings && allRatings.length > 0) {
      const total = allRatings.length;
      const avg = allRatings.reduce((sum, r) => sum + r.rating, 0) / total;

      await supabase
        .from("comics")
        .update({
          avg_rating: Math.round(avg * 100) / 100,
          total_ratings: total,
        })
        .eq("id", comic_id);
    }

    // Update user's total_ratings count
    const { data: userRatings } = await supabase
      .from("ratings")
      .select("id", { count: "exact" })
      .eq("user_id", user.id);

    await supabase
      .from("profiles")
      .update({ total_ratings: userRatings?.length || 0 })
      .eq("id", user.id);

    return NextResponse.json({ rating: ratingData }, { status: 200 });
  } catch (err) {
    console.error("Ratings route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const comicId = searchParams.get("comic_id");

  if (!comicId) {
    return NextResponse.json({ error: "comic_id is required" }, { status: 400 });
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("ratings")
      .select(`
        *,
        profiles (username, display_name, avatar_url)
      `)
      .eq("comic_id", comicId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ratings: data || [] });
  } catch (err) {
    console.error("Get ratings error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
