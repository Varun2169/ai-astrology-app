import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const FREE_ASTRO_CHART_URL = "https://api.freeastroapi.com/api/v2/vedic/chart";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function hasExpectedChartShape(value: unknown): value is {
  ascendant: unknown;
  planets: unknown[];
  metadata?: Record<string, unknown>;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "ascendant" in value &&
    "planets" in value &&
    Array.isArray((value as { planets: unknown }).planets)
  );
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const apiKey = Deno.env.get("FREE_ASTRO_API_KEY");
  if (!apiKey) {
    return json({ error: "Astrology service is not configured" }, 503);
  }

  // A fixed, non-user profile proves that the provider connection works without
  // storing or exposing a user's birth details during this first integration step.
  const providerResponse = await fetch(FREE_ASTRO_CHART_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: JSON.stringify({
      year: 1990,
      month: 5,
      day: 15,
      hour: 14,
      minute: 30,
      city: "Mumbai",
      lat: 19.076,
      lng: 72.8777,
      tz_str: "Asia/Kolkata",
      ayanamsha: "lahiri",
      house_system: "whole_sign",
      node_type: "mean",
    }),
  });

  const result: unknown = await providerResponse.json().catch(() => null);

  if (!providerResponse.ok) {
    console.error("FreeAstroAPI test request failed", {
      status: providerResponse.status,
    });
    return json({ error: "Astrology provider request failed" }, 502);
  }

  if (!hasExpectedChartShape(result)) {
    console.error("FreeAstroAPI returned an unexpected chart response shape");
    return json({ error: "Astrology provider returned an unexpected response" }, 502);
  }

  return json({
    ok: true,
    provider: "FreeAstroAPI",
    chart: {
      ascendant: result.ascendant,
      planetCount: result.planets.length,
      timezone: result.metadata?.timezone_used ?? null,
    },
  });
});
