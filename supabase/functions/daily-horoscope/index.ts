import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const FREE_ASTRO_HOROSCOPE_URL =
  'https://api.freeastroapi.com/api/v2/vedic/horoscope/daily/personal';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

type BirthProfileRow = {
  date_of_birth: string | null;
  birth_time: string | null;
  birth_time_known: boolean;
  birth_city: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function parseBirthTime(value: string) {
  const twelveHour = value.match(/^(\d{1,2}):(\d{2})(?:\:\d{2})?\s*(AM|PM)$/i);
  if (twelveHour) {
    const [, rawHour, rawMinute, period] = twelveHour;
    let hour = Number(rawHour) % 12;
    if (period.toUpperCase() === 'PM') hour += 12;
    return { hour, minute: Number(rawMinute) };
  }
  const twentyFourHour = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!twentyFourHour) return null;
  const hour = Number(twentyFourHour[1]);
  const minute = Number(twentyFourHour[2]);
  return hour <= 23 && minute <= 59 ? { hour, minute } : null;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const apiKey = Deno.env.get('FREE_ASTRO_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!apiKey || !supabaseUrl || !anonKey)
    return json({ error: 'Horoscope service is not configured' }, 503);

  const authorization = request.headers.get('Authorization') ?? '';
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Authentication is required' }, 401);
  const readingDate = new Date().toISOString().slice(0, 10);
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const admin = serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

  if (admin) {
    const { data: savedReading, error: savedReadingError } = await admin
      .from('horoscope_readings')
      .select('reading_data, created_at')
      .eq('user_id', userData.user.id)
      .eq('period', 'daily')
      .eq('reading_date', readingDate)
      .maybeSingle();
    if (!savedReadingError && savedReading?.reading_data) {
      return json({ horoscope: savedReading.reading_data, generatedAt: savedReading.created_at, cached: true });
    }
  }

  const { data: birthProfile, error: profileError } = await supabase
    .from('birth_profiles')
    .select(
      'date_of_birth, birth_time, birth_time_known, birth_city, latitude, longitude, timezone',
    )
    .eq('user_id', userData.user.id)
    .maybeSingle<BirthProfileRow>();
  if (profileError) return json({ error: 'Could not read your birth profile' }, 500);
  if (!birthProfile?.date_of_birth || !birthProfile.birth_time_known || !birthProfile.birth_time)
    return json(
      { error: 'Add your birth date and exact birth time before generating a horoscope.' },
      422,
    );
  if (!birthProfile.birth_city)
    return json({ error: 'Add your birth city before generating a horoscope.' }, 422);

  const birthTime = parseBirthTime(birthProfile.birth_time);
  const [year, month, day] = birthProfile.date_of_birth.split('-').map(Number);
  if (!birthTime || !year || !month || !day)
    return json({ error: 'Your saved birth details are invalid.' }, 422);

  const providerPayload: Record<string, unknown> = {
    year,
    month,
    day,
    hour: birthTime.hour,
    minute: birthTime.minute,
    city: birthProfile.birth_city,
    ayanamsha: 'lahiri',
    house_system: 'whole_sign',
    node_type: 'mean',
    target_date: readingDate,
    include_evidence: false,
    include_raw_facts: false,
    include_interpretation_blocks: true,
  };
  if (birthProfile.latitude !== null && birthProfile.longitude !== null) {
    providerPayload.lat = birthProfile.latitude;
    providerPayload.lng = birthProfile.longitude;
  }
  if (birthProfile.timezone) providerPayload.tz_str = birthProfile.timezone;

  const providerResponse = await fetch(FREE_ASTRO_HOROSCOPE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify(providerPayload),
  });
  const horoscope: unknown = await providerResponse.json().catch(() => null);
  if (!providerResponse.ok) {
    const status = providerResponse.status === 429 ? 429 : 502;
    console.error('FreeAstroAPI horoscope request failed', { status: providerResponse.status });
    return json(
      {
        error:
          status === 429
            ? 'The daily horoscope limit has been reached. Please try again later.'
            : 'Your horoscope could not be generated right now. Please try again shortly.',
      },
      status,
    );
  }
  if (typeof horoscope !== 'object' || horoscope === null)
    return json({ error: 'The horoscope provider returned an unexpected response.' }, 502);

  if (admin) {
    const { error: saveError } = await admin.from('horoscope_readings').upsert(
      {
        user_id: userData.user.id,
        period: 'daily',
        reading_date: readingDate,
        reading_data: horoscope,
      },
      { onConflict: 'user_id,period,reading_date' },
    );
    if (saveError) console.error('Could not cache horoscope', { message: saveError.message });
  }

  return json({ horoscope, generatedAt: new Date().toISOString() });
});
