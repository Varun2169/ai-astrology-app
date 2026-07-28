import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const FREE_ASTRO_CHAT_URL = 'https://api.freeastroapi.com/api/v2/vedic/chat';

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
  preferred_language: string;
  explanation_style: string;
};

type ProfileRow = { full_name: string | null; display_name: string | null };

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

function localeFor(preference: string) {
  if (preference === 'Hindi') return 'hi';
  if (preference === 'Hinglish') return 'en-IN';
  return 'en';
}

function toneFor(style: string) {
  if (style === 'Traditional' || style === 'Detailed') return 'technical';
  return 'gentle';
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const apiKey = Deno.env.get('FREE_ASTRO_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!apiKey || !supabaseUrl || !anonKey)
    return json({ error: 'Astrology chat is not configured' }, 503);

  const authorization = request.headers.get('Authorization') ?? '';
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Authentication is required' }, 401);

  const body = await request.json().catch(() => null);
  const message =
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string'
      ? body.message.trim()
      : '';
  const conversationId =
    typeof body === 'object' &&
    body !== null &&
    'conversationId' in body &&
    typeof body.conversationId === 'string'
      ? body.conversationId.trim()
      : undefined;
  if (!message) return json({ error: 'Write a question for your astrology guide.' }, 422);
  if (message.length > 3400)
    return json({ error: 'Please keep your question under 3,400 characters.' }, 422);
  if (conversationId && conversationId.length > 120)
    return json({ error: 'This conversation is no longer valid. Start a new one.' }, 422);

  const [{ data: birthProfile, error: birthProfileError }, { data: profile, error: profileError }] =
    await Promise.all([
      supabase
        .from('birth_profiles')
        .select(
          'date_of_birth, birth_time, birth_time_known, birth_city, latitude, longitude, timezone, preferred_language, explanation_style',
        )
        .eq('user_id', userData.user.id)
        .maybeSingle<BirthProfileRow>(),
      supabase
        .from('profiles')
        .select('full_name, display_name')
        .eq('user_id', userData.user.id)
        .maybeSingle<ProfileRow>(),
    ]);
  if (birthProfileError || profileError)
    return json({ error: 'Could not read your birth profile' }, 500);
  if (!birthProfile?.date_of_birth || !birthProfile.birth_time_known || !birthProfile.birth_time)
    return json(
      { error: 'Add your birth date and exact birth time before asking a personal question.' },
      422,
    );
  if (!birthProfile.birth_city)
    return json({ error: 'Add your birth city before asking a personal question.' }, 422);

  const birthTime = parseBirthTime(birthProfile.birth_time);
  const [year, month, day] = birthProfile.date_of_birth.split('-').map(Number);
  if (!birthTime || !year || !month || !day)
    return json({ error: 'Your saved birth details are invalid.' }, 422);

  const providerProfile: Record<string, unknown> = {
    name: profile?.display_name || profile?.full_name || 'Seeker',
    year,
    month,
    day,
    hour: birthTime.hour,
    minute: birthTime.minute,
    city: birthProfile.birth_city,
    ayanamsha: 'lahiri',
    house_system: 'whole_sign',
    node_type: 'mean',
  };
  if (birthProfile.latitude !== null && birthProfile.longitude !== null) {
    providerProfile.lat = birthProfile.latitude;
    providerProfile.lng = birthProfile.longitude;
  }
  if (birthProfile.timezone) providerProfile.tz_str = birthProfile.timezone;

  const providerResponse = await fetch(FREE_ASTRO_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify({
      message: `${message}\n\nPlease be warm, conversational, and practical. Ground the answer in the chart facts you use, explain those factors simply, and clearly say when the chart cannot support a certain claim. Do not make guarantees or present astrology as certainty.`,
      conversation_id: conversationId,
      memory: 'thread',
      locale: localeFor(birthProfile.preferred_language),
      tone: toneFor(birthProfile.explanation_style),
      reference_date: new Date().toISOString().slice(0, 10),
      profile: providerProfile,
      debug: false,
    }),
  });
  const providerData: unknown = await providerResponse.json().catch(() => null);
  if (!providerResponse.ok) {
    const status = providerResponse.status === 429 ? 429 : 502;
    const message =
      status === 429
        ? 'The astrology chat limit has been reached. Please try again when your allowance resets.'
        : 'The astrology guide is unavailable right now. Please try again shortly.';
    console.error('FreeAstroAPI chat request failed', { status: providerResponse.status });
    return json({ error: message }, status);
  }
  if (
    typeof providerData !== 'object' ||
    providerData === null ||
    !('reply' in providerData) ||
    typeof providerData.reply !== 'string' ||
    !('conversation_id' in providerData) ||
    typeof providerData.conversation_id !== 'string'
  ) {
    return json({ error: 'The astrology guide returned an unexpected response.' }, 502);
  }

  const response = providerData as Record<string, unknown>;
  return json({
    reply: response.reply,
    conversation_id: response.conversation_id,
    needs_birth_data: response.needs_birth_data === true,
    required_fields: response.required_fields,
    quota: response.quota,
  });
});
