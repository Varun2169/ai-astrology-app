import { supabase } from '@/lib/supabase';

export type VedicChart = {
  ascendant: { sign?: string; degree?: number; nakshatra?: { name?: string; pada?: number } };
  planets: {
    name?: string;
    planet?: string;
    sign?: string;
    sign_name?: string;
    degree?: number;
    house?: number;
    nakshatra?: { name?: string; pada?: number };
  }[];
  houses?: unknown[];
  metadata?: { timezone_used?: string };
};

type VedicChartResponse = { chart: VedicChart; cached: boolean; generatedAt: string };

export async function getVedicChart(force = false) {
  const { data, error } = await supabase.functions.invoke<VedicChartResponse>('vedic-chart', {
    body: { force },
  });

  if (error) {
    const context = error.context;
    const body = context instanceof Response ? await context.json().catch(() => null) : null;
    const message =
      typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
        ? body.error
        : error.message;
    throw new Error(message);
  }
  if (!data?.chart) throw new Error('The chart service returned no data.');
  return data;
}
