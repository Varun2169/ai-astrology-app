import { supabase } from '@/lib/supabase';

export type DailyHoroscope = {
  theme?: { headline?: string; primary_influence?: string; dominant_dasha?: string };
  narrative?: { summary?: string; opportunity?: string; caution?: string; best_use?: string };
  scores?: Record<string, { score?: number; band?: string; explanation?: string }>;
  sections?: {
    key?: string;
    title?: string;
    score?: number;
    band?: string;
    summary?: string;
    advice?: string;
  }[];
  panchang?: {
    weekday?: string;
    tithi?: { name?: string };
    nakshatra?: { name?: string };
  };
};

type DailyHoroscopeResponse = { horoscope?: DailyHoroscope; generatedAt?: string; cached?: boolean };

type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord {
  return typeof value === 'object' && value !== null ? (value as UnknownRecord) : {};
}

function text(value: unknown) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '').trim() ||
        undefined
    : undefined;
}

function textFrom(value: unknown, ...keys: string[]) {
  const raw = record(value);
  for (const key of keys) {
    const candidate = text(raw[key]);
    if (candidate) return candidate;
  }
  return text(value);
}

function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function normalizeHoroscope(value: unknown): DailyHoroscope {
  const raw = record(value);
  const theme = record(raw.theme);
  const narrative = record(raw.narrative);
  const panchang = record(raw.panchang);
  const tithi = record(panchang.tithi);
  const nakshatra = record(panchang.nakshatra);
  const sections = Array.isArray(raw.sections)
    ? raw.sections.map(record).map((section) => ({
        key: text(section.key),
        title: text(section.title),
        score: number(section.score),
        band: text(section.band),
        summary: text(section.summary),
        advice: text(section.advice),
      }))
    : undefined;

  return {
    theme: {
      headline: text(theme.headline),
      // FreeAstroAPI V2 returns these fields as rich objects, not strings.
      // Select the human-readable fields before they reach a React Native Text node.
      primary_influence: textFrom(theme.primary_influence, 'summary', 'title'),
      dominant_dasha: textFrom(theme.dominant_dasha, 'lord', 'level'),
    },
    narrative: {
      summary: text(narrative.summary),
      opportunity: text(narrative.opportunity),
      caution: text(narrative.caution),
      best_use: text(narrative.best_use),
    },
    sections,
    panchang: {
      weekday: textFrom(panchang.weekday, 'name'),
      tithi: { name: text(tithi.name) },
      nakshatra: { name: text(nakshatra.name) },
    },
  };
}

export async function getDailyHoroscope() {
  const { data, error } =
    await supabase.functions.invoke<DailyHoroscopeResponse>('daily-horoscope');
  if (error) {
    const context = error.context;
    const body =
      context && typeof (context as { json?: unknown }).json === 'function'
        ? await (context as { json: () => Promise<unknown> }).json().catch(() => null)
        : null;
    const message =
      typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
        ? body.error
        : error.message;
    throw new Error(message);
  }
  if (!data?.horoscope) throw new Error('The horoscope service returned no daily data.');
  return { ...data, horoscope: normalizeHoroscope(data.horoscope) };
}
