import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const FREE_ASTRO_CHART_URL = "https://api.freeastroapi.com/api/v2/vedic/chart";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

type BirthProfileRow = {
  user_id: string;
  date_of_birth: string | null;
  birth_time: string | null;
  birth_time_known: boolean;
  birth_city: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  updated_at: string;
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function parseBirthTime(value: string) {
  const twelveHour = value.match(/^(\d{1,2}):(\d{2})(?:\:\d{2})?\s*(AM|PM)$/i);
  if (twelveHour) {
    const [, rawHour, rawMinute, period] = twelveHour;
    let hour = Number(rawHour) % 12;
    if (period.toUpperCase() === "PM") hour += 12;
    return { hour, minute: Number(rawMinute) };
  }

  const twentyFourHour = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!twentyFourHour) return null;
  const hour = Number(twentyFourHour[1]);
  const minute = Number(twentyFourHour[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function hasExpectedChartShape(value: unknown): value is Record<string, unknown> & { planets: unknown[] } {
  return (
    typeof value === "object" &&
    value !== null &&
    "ascendant" in value &&
    "planets" in value &&
    Array.isArray((value as { planets: unknown }).planets)
  );
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const apiKey = Deno.env.get("FREE_ASTRO_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!apiKey || !supabaseUrl || !anonKey)
    return json({ error: "Astrology service is not configured" }, 503);

  const authorization = request.headers.get("Authorization") ?? "";
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: "Authentication is required" }, 401);

  const { data: birthProfile, error: profileError } = await supabase
    .from("birth_profiles")
    .select(
      "user_id, date_of_birth, birth_time, birth_time_known, birth_city, latitude, longitude, timezone, updated_at",
    )
    .eq("user_id", userData.user.id)
    .maybeSingle<BirthProfileRow>();

  if (profileError) return json({ error: "Could not read birth details" }, 500);
  if (!birthProfile?.date_of_birth || !birthProfile.birth_time_known || !birthProfile.birth_time)
    return json({ error: "Add your birth date and exact birth time before generating a chart" }, 422);
  if (!birthProfile.birth_city) return json({ error: "Add your birth city before generating a chart" }, 422);

  const birthTime = parseBirthTime(birthProfile.birth_time);
  const [year, month, day] = birthProfile.date_of_birth.split("-").map(Number);
  if (!birthTime || !year || !month || !day) return json({ error: "Your saved birth details are invalid" }, 422);

  const body = await request.json().catch(() => ({}));
  const force = typeof body === "object" && body !== null && "force" in body && body.force === true;

  if (!force) {
    const { data: cachedChart, error: cacheError } = await supabase
      .from("astrology_charts")
      .select("chart_data, created_at")
      .eq("user_id", userData.user.id)
      .eq("birth_profile_updated_at", birthProfile.updated_at)
      .maybeSingle();
    if (cacheError) return json({ error: "Could not load the saved chart" }, 500);
    if (cachedChart)
      return json({ chart: cachedChart.chart_data, cached: true, generatedAt: cachedChart.created_at });
  }

  const providerPayload: Record<string, unknown> = {
    year,
    month,
    day,
    hour: birthTime.hour,
    minute: birthTime.minute,
    city: birthProfile.birth_city,
    ayanamsha: "lahiri",
    house_system: "whole_sign",
    node_type: "mean",
  };
  if (birthProfile.latitude !== null && birthProfile.longitude !== null) {
    providerPayload.lat = birthProfile.latitude;
    providerPayload.lng = birthProfile.longitude;
  }
  if (birthProfile.timezone) providerPayload.tz_str = birthProfile.timezone;

  const providerResponse = await fetch(FREE_ASTRO_CHART_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify(providerPayload),
  });
  const chart: unknown = await providerResponse.json().catch(() => null);
  if (!providerResponse.ok) {
    console.error("FreeAstroAPI chart request failed", { status: providerResponse.status });
    return json({ error: "The astrology provider could not generate a chart right now" }, 502);
  }
  if (!hasExpectedChartShape(chart)) return json({ error: "The astrology provider returned an unexpected chart" }, 502);

  const { data: storedChart, error: storeError } = await supabase
    .from("astrology_charts")
    .upsert(
      {
        user_id: userData.user.id,
        birth_profile_updated_at: birthProfile.updated_at,
        provider: "FreeAstroAPI",
        chart_data: chart,
      },
      { onConflict: "user_id,birth_profile_updated_at" },
    )
    .select("created_at")
    .single();
  if (storeError) {
    console.error("Could not save astrology chart", storeError.message);
    return json({ error: "The chart was calculated but could not be saved" }, 500);
  }

  return json({ chart, cached: false, generatedAt: storedChart.created_at });
});
