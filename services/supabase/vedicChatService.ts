import { supabase } from '@/lib/supabase';

export type VedicChatQuota = {
  limit: number;
  used: number;
  remaining: number;
  resetAt?: string | null;
};

export type VedicChatReply = {
  reply: string;
  conversationId: string;
  quota?: VedicChatQuota;
};

export type VedicChatHistoryItem = { role: 'user' | 'assistant'; content: string };

type VedicChatResponse = {
  reply?: string;
  conversation_id?: string;
  needs_birth_data?: boolean;
  required_fields?: string[];
  quota?: { limit?: number; used?: number; remaining?: number; reset_at?: string | null };
};

function safeText(value: unknown) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '').trim()
    : '';
}

export async function askVedicAstrologer(
  message: string,
  conversationId?: string,
  history: VedicChatHistoryItem[] = [],
) {
  const { data, error } = await supabase.functions.invoke<VedicChatResponse>(
    'gemini-astrology-chat',
    {
      body: { message, conversationId, history },
    },
  );

  if (error) {
    const context = error.context;
    // React Native's fetch Response can come from a different runtime realm, so
    // `instanceof Response` is unreliable here. Read the structured Edge Function
    // error by capability instead, keeping the useful server message visible.
    const body =
      context && typeof (context as { json?: unknown }).json === 'function'
        ? await (context as { json: () => Promise<unknown> }).json().catch(() => null)
        : null;
    const messageFromServer =
      typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
        ? body.error
        : error.message;
    throw new Error(messageFromServer);
  }

  if (data?.needs_birth_data) {
    const missing = data.required_fields?.join(', ');
    throw new Error(
      missing
        ? `Add your ${missing} before asking a personal question.`
        : 'Add your birth details first.',
    );
  }
  const reply = safeText(data?.reply);
  if (!reply || !data?.conversation_id) {
    throw new Error('The astrology guide could not answer right now. Please try again.');
  }

  return {
    reply,
    conversationId: data.conversation_id,
    quota: data.quota
      ? {
          limit: data.quota.limit ?? 0,
          used: data.quota.used ?? 0,
          remaining: data.quota.remaining ?? 0,
          resetAt: data.quota.reset_at,
        }
      : undefined,
  } satisfies VedicChatReply;
}
