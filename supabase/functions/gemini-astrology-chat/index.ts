import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const FREE_ASTRO_CHART_URL = 'https://api.freeastroapi.com/api/v2/vedic/chart';
const FREE_ASTRO_CHAT_URL = 'https://api.freeastroapi.com/api/v2/vedic/chat';
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';
const DAILY_MESSAGE_LIMIT = 15;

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
  updated_at: string;
  preferred_language: string;
  explanation_style: string;
};

type ProfileRow = { full_name: string | null; display_name: string | null };
type HistoryItem = { role: 'user' | 'assistant'; content: string };
type StoredMessageRow = { role: string; content: string };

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

function preferredLanguage(value: string) {
  if (value === 'Hindi') return 'Hindi';
  if (value === 'Hinglish') return 'natural Hinglish';
  return 'English';
}

function localeFor(value: string) {
  if (value === 'Hindi') return 'hi';
  if (value === 'Hinglish') return 'en-IN';
  return 'en';
}

function toneFor(value: string) {
  return value === 'Traditional' || value === 'Detailed' ? 'technical' : 'gentle';
}

function compactChart(raw: unknown) {
  const chart = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const ascendant =
    typeof chart.ascendant === 'object' && chart.ascendant !== null
      ? (chart.ascendant as Record<string, unknown>)
      : {};
  const planets = Array.isArray(chart.planets) ? chart.planets : [];
  return {
    ascendant: {
      sign: ascendant.sign,
      degree: ascendant.degree,
      nakshatra: ascendant.nakshatra,
    },
    planets: planets
      .filter(
        (planet): planet is Record<string, unknown> =>
          typeof planet === 'object' && planet !== null,
      )
      .map((planet) => ({
        name: planet.name ?? planet.planet,
        sign: planet.sign ?? planet.sign_name,
        degree: planet.degree,
        house: planet.house,
        nakshatra: planet.nakshatra,
      })),
  };
}

async function generateChart(
  apiKey: string,
  birthProfile: BirthProfileRow,
  birthTime: { hour: number; minute: number },
) {
  const [year, month, day] = birthProfile.date_of_birth!.split('-').map(Number);
  const payload: Record<string, unknown> = {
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
    payload.lat = birthProfile.latitude;
    payload.lng = birthProfile.longitude;
  }
  if (birthProfile.timezone) payload.tz_str = birthProfile.timezone;

  const response = await fetch(FREE_ASTRO_CHART_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error('chart unavailable');
  return data;
}

async function generateFreeAstroFallback(
  apiKey: string,
  birthProfile: BirthProfileRow,
  birthTime: { hour: number; minute: number },
  name: string,
  message: string,
) {
  const [year, month, day] = birthProfile.date_of_birth!.split('-').map(Number);
  const profile: Record<string, unknown> = {
    name,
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
    profile.lat = birthProfile.latitude;
    profile.lng = birthProfile.longitude;
  }
  if (birthProfile.timezone) profile.tz_str = birthProfile.timezone;

  const response = await fetch(FREE_ASTRO_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify({
      message: `${message}\n\nGive a complete, warm answer grounded in the supplied chart. Do not make guarantees.`,
      memory: 'thread',
      locale: localeFor(birthProfile.preferred_language),
      tone: toneFor(birthProfile.explanation_style),
      reference_date: new Date().toISOString().slice(0, 10),
      profile,
      debug: false,
    }),
  });
  const data: unknown = await response.json().catch(() => null);
  const reply =
    typeof data === 'object' && data !== null && 'reply' in data && typeof data.reply === 'string'
      ? data.reply.trim()
      : '';
  return response.ok && reply ? reply : null;
}

function toHistory(messages: StoredMessageRow[]): HistoryItem[] {
  return messages
    .filter(
      (message): message is StoredMessageRow & HistoryItem =>
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string',
    )
    .reverse()
    .map((message) => ({ role: message.role, content: message.content.slice(0, 1600) }));
}

function titleFromMessage(message: string) {
  const clean = message.replace(/\s+/g, ' ').trim();
  return clean.length > 72 ? `${clean.slice(0, 69).trimEnd()}…` : clean;
}

type GeminiCandidate = {
  content?: { parts?: { text?: unknown }[] };
  finishReason?: unknown;
  finishMessage?: unknown;
  tokenCount?: unknown;
};

type GeminiUsage = { promptTokens: number; outputTokens: number };

function numberOrZero(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

function readGeminiUsage(value: unknown): GeminiUsage {
  const usage =
    typeof value === 'object' && value !== null && 'usageMetadata' in value
      ? (value as { usageMetadata?: Record<string, unknown> }).usageMetadata
      : undefined;
  return {
    promptTokens: numberOrZero(usage?.promptTokenCount),
    outputTokens: numberOrZero(usage?.candidatesTokenCount),
  };
}

function readGeminiReply(value: unknown) {
  const candidate =
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as { candidates?: unknown }).candidates)
      ? ((value as { candidates: GeminiCandidate[] }).candidates[0] ?? null)
      : null;
  const reply = candidate?.content?.parts
    ?.map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();
  return {
    reply: reply ?? '',
    finishReason: typeof candidate?.finishReason === 'string' ? candidate.finishReason : 'unknown',
    finishMessage: typeof candidate?.finishMessage === 'string' ? candidate.finishMessage : '',
    tokenCount: typeof candidate?.tokenCount === 'number' ? candidate.tokenCount : undefined,
  };
}

function isCompleteReply(reply: string, finishReason: string) {
  const words = reply.split(/\s+/).filter(Boolean).length;
  return words >= 80 && finishReason === 'STOP' && /[.!?…][”')\]]?$/.test(reply.trim());
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const geminiKey = Deno.env.get('GEMINI_API_KEY');
  const freeAstroKey = Deno.env.get('FREE_ASTRO_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!geminiKey)
    return json(
      {
        error:
          'Gemini is not configured yet. Add GEMINI_API_KEY to Supabase Edge Function secrets.',
      },
      503,
    );
  if (!freeAstroKey || !supabaseUrl || !anonKey || !serviceRoleKey)
    return json({ error: 'Astrology chat is not configured' }, 503);

  const authorization = request.headers.get('Authorization') ?? '';
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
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
      : crypto.randomUUID();
  const hasExistingConversation =
    typeof body === 'object' &&
    body !== null &&
    'conversationId' in body &&
    typeof body.conversationId === 'string' &&
    body.conversationId.trim().length > 0;
  if (!message) return json({ error: 'Write a question for your astrology guide.' }, 422);
  if (message.length > 3400)
    return json({ error: 'Please keep your question under 3,400 characters.' }, 422);
  if (conversationId.length > 120)
    return json({ error: 'This conversation is no longer valid. Start a new one.' }, 422);

  const [{ data: birthProfile, error: birthProfileError }, { data: profile, error: profileError }] =
    await Promise.all([
      supabase
        .from('birth_profiles')
        .select(
          'date_of_birth, birth_time, birth_time_known, birth_city, latitude, longitude, timezone, updated_at, preferred_language, explanation_style',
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
  if (
    !birthProfile?.date_of_birth ||
    !birthProfile.birth_time_known ||
    !birthProfile.birth_time ||
    !birthProfile.birth_city
  )
    return json(
      { error: 'Add your birth date, exact time, and city before asking a personal question.' },
      422,
    );
  const birthTime = parseBirthTime(birthProfile.birth_time);
  if (!birthTime) return json({ error: 'Your saved birth time is invalid.' }, 422);

  const { data: savedChart, error: savedChartError } = await supabase
    .from('astrology_charts')
    .select('chart_data')
    .eq('user_id', userData.user.id)
    .eq('birth_profile_updated_at', birthProfile.updated_at)
    .maybeSingle();
  if (savedChartError) return json({ error: 'Could not load your verified chart.' }, 500);

  let chart = savedChart?.chart_data;
  if (!chart) {
    try {
      chart = await generateChart(freeAstroKey, birthProfile, birthTime);
    } catch {
      return json(
        { error: 'Your verified chart could not be loaded right now. Please try again.' },
        502,
      );
    }
  }

  let resolvedConversationId = conversationId;
  if (hasExistingConversation) {
    const { data: conversation, error: conversationError } = await admin
      .from('ai_chat_conversations')
      .select('id')
      .eq('id', conversationId)
      .eq('user_id', userData.user.id)
      .maybeSingle();
    if (conversationError) return json({ error: 'Could not load this conversation.' }, 500);
    if (!conversation) return json({ error: 'This conversation no longer exists. Start a new one.' }, 404);
  } else {
    resolvedConversationId = crypto.randomUUID();
  }

  const { data: storedMessages, error: messagesError } = await admin
    .from('ai_chat_messages')
    .select('role, content')
    .eq('conversation_id', resolvedConversationId)
    .eq('user_id', userData.user.id)
    .order('created_at', { ascending: false })
    .limit(12);
  if (messagesError) return json({ error: 'Could not load this conversation.' }, 500);
  const history = toHistory((storedMessages ?? []) as StoredMessageRow[]);
  const { data: latestMessage, error: latestMessageError } = await admin
    .from('ai_chat_messages')
    .select('created_at')
    .eq('user_id', userData.user.id)
    .eq('role', 'user')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latestMessageError) return json({ error: 'Could not check chat activity.' }, 500);
  if (latestMessage && Date.now() - new Date(latestMessage.created_at).getTime() < 3000) {
    return json({ error: 'Please wait a moment before sending another message.' }, 429);
  }

  const systemInstruction = `You are an engaging, kind astrology companion for ${profile?.display_name || profile?.full_name || 'the user'}. You receive VERIFIED Vedic chart facts calculated by FreeAstroAPI. Interpret only those supplied facts; never calculate placements yourself, invent chart details, claim certainty, or guarantee events. Be warm, specific, lively, and conversational—not corporate or generic. When useful, include a short "What I used" line naming the actual placements or chart facts behind the reading. Be honest about uncertainty. Do not give medical, legal, financial, or safety-critical advice. Reply in ${preferredLanguage(birthProfile.preferred_language)}. Match the user's requested detail level: ${birthProfile.explanation_style}. Keep normal answers to 120–220 words. Always end with a complete sentence; never leave a thought unfinished.`;
  const chartContext = JSON.stringify(compactChart(chart));
  const contents = [
    ...history.map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })),
    {
      role: 'user',
      parts: [
        { text: `Verified FreeAstroAPI chart data:\n${chartContext}\n\nUser question: ${message}` },
      ],
    },
  ];

  const requestGemini = (requestContents: typeof contents) =>
    fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: requestContents,
        generationConfig: {
          maxOutputTokens: 2048,
          thinkingConfig: { thinkingLevel: 'minimal' },
        },
      }),
    });

  const geminiResponse = await requestGemini(contents);
  let geminiData: unknown = await geminiResponse.json().catch(() => null);
  let usedFreeAstroFallback = false;
  if (!geminiResponse.ok) {
    const providerMessage =
      typeof geminiData === 'object' &&
      geminiData !== null &&
      'error' in geminiData &&
      typeof geminiData.error === 'object' &&
      geminiData.error !== null &&
      'message' in geminiData.error &&
      typeof geminiData.error.message === 'string'
        ? geminiData.error.message
        : 'No provider message';
    console.error('Gemini request failed', { status: geminiResponse.status, providerMessage });
    const error =
      geminiResponse.status === 400
        ? 'Gemini rejected the request format. I’m updating the connection.'
        : geminiResponse.status === 403
          ? 'Gemini rejected this API key or its permissions. Check the key’s API restrictions.'
          : geminiResponse.status === 404
            ? 'The selected Gemini model is not available to this API key.'
            : 'The AI guide is unavailable right now. Please try again shortly.';
    const fallbackReply = await generateFreeAstroFallback(
      freeAstroKey,
      birthProfile,
      birthTime,
      profile?.display_name || profile?.full_name || 'Seeker',
      message,
    );
    if (!fallbackReply) return json({ error }, 502);
    usedFreeAstroFallback = true;
    geminiData = {
      candidates: [{ content: { parts: [{ text: fallbackReply }] }, finishReason: 'STOP' }],
    };
  }
  const firstAttempt = readGeminiReply(geminiData);
  const firstUsage = readGeminiUsage(geminiData);
  let { reply, finishReason, finishMessage, tokenCount } = firstAttempt;
  let inputTokens = firstUsage.promptTokens;
  let outputTokens = firstUsage.outputTokens;
  // Retry only when the provider did not return a complete answer. Do not replace a
  // usable answer with another fragment, which was the source of the visible cut-offs.
  if (!usedFreeAstroFallback && !isCompleteReply(reply, finishReason)) {
    const retryResponse = await requestGemini([
      ...contents,
      {
        role: 'user' as const,
        parts: [{ text: 'Give the complete answer now. Finish every sentence and use 120–220 words.' }],
      },
    ]);
    const retryData: unknown = await retryResponse.json().catch(() => null);
    const retryUsage = readGeminiUsage(retryData);
    inputTokens += retryUsage.promptTokens;
    outputTokens += retryUsage.outputTokens;
    if (retryResponse.ok) {
      const retryAttempt = readGeminiReply(retryData);
      if (isCompleteReply(retryAttempt.reply, retryAttempt.finishReason)) {
        ({ reply, finishReason, finishMessage, tokenCount } = retryAttempt);
      }
    }
  }
  console.log('Gemini response', {
    characters: reply.length,
    words: reply.split(/\s+/).filter(Boolean).length,
    finishReason,
    finishMessage,
    tokenCount,
  });
  if (!usedFreeAstroFallback && !isCompleteReply(reply, finishReason)) {
    const fallbackReply = await generateFreeAstroFallback(
      freeAstroKey,
      birthProfile,
      birthTime,
      profile?.display_name || profile?.full_name || 'Seeker',
      message,
    );
    if (fallbackReply) {
      reply = fallbackReply;
      finishReason = 'FALLBACK';
      usedFreeAstroFallback = true;
    }
  }
  if (!usedFreeAstroFallback && !isCompleteReply(reply, finishReason)) {
    console.error('Gemini response was incomplete', {
      firstFinishReason: firstAttempt.finishReason,
      firstCharacters: firstAttempt.reply.length,
      finalFinishReason: finishReason,
      finalCharacters: reply.length,
    });
    return json({ error: 'The AI guide returned an incomplete answer. Please send your question again.' }, 502);
  }

  const { data: usageRows, error: usageError } = await admin.rpc('consume_ai_chat_quota', {
    p_user_id: userData.user.id,
    p_daily_limit: DAILY_MESSAGE_LIMIT,
    p_input_tokens: inputTokens,
    p_output_tokens: outputTokens,
  });
  const usage = usageRows?.[0];
  if (usageError || !usage) return json({ error: 'Could not check your daily message allowance.' }, 500);
  if (!usage.allowed) {
    return json(
      {
        error: `You have reached today’s ${DAILY_MESSAGE_LIMIT}-message AI guide allowance. It resets tomorrow.`,
        quota: usage,
      },
      429,
    );
  }

  if (!hasExistingConversation) {
    const { error: createConversationError } = await admin.from('ai_chat_conversations').insert({
      id: resolvedConversationId,
      user_id: userData.user.id,
      title: titleFromMessage(message),
    });
    if (createConversationError) return json({ error: 'Could not save your new conversation.' }, 500);
  }
  const now = new Date().toISOString();
  const { error: saveMessagesError } = await admin.from('ai_chat_messages').insert([
    {
      conversation_id: resolvedConversationId,
      user_id: userData.user.id,
      role: 'user',
      content: message,
    },
    {
      conversation_id: resolvedConversationId,
      user_id: userData.user.id,
      role: 'assistant',
      content: reply,
    },
  ]);
  if (saveMessagesError) return json({ error: 'Could not save this reading.' }, 500);
  const { error: updateConversationError } = await admin
    .from('ai_chat_conversations')
    .update({ last_message_at: now })
    .eq('id', resolvedConversationId)
    .eq('user_id', userData.user.id);
  if (updateConversationError) return json({ error: 'Could not update this conversation.' }, 500);

  return json({
    reply,
    conversation_id: resolvedConversationId,
    quota: {
      limit: DAILY_MESSAGE_LIMIT,
      used: usage.used,
      remaining: usage.remaining,
      reset_at: usage.reset_at,
    },
  });
});
