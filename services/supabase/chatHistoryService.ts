import { supabase } from '@/lib/supabase';

export type SavedConversation = {
  id: string;
  title: string;
  lastMessageAt: string;
  createdAt: string;
};

export type SavedChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export async function listSavedConversations() {
  const { data, error } = await supabase
    .from('ai_chat_conversations')
    .select('id, title, last_message_at, created_at')
    .order('last_message_at', { ascending: false })
    .limit(30);
  if (error) throw new Error('Could not load saved chats.');
  return (data ?? []).map(
    (conversation): SavedConversation => ({
      id: conversation.id,
      title: conversation.title,
      lastMessageAt: conversation.last_message_at,
      createdAt: conversation.created_at,
    }),
  );
}

export async function loadSavedConversation(conversationId: string) {
  const { data, error } = await supabase
    .from('ai_chat_messages')
    .select('id, role, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(100);
  if (error) throw new Error('Could not open this saved chat.');
  return (data ?? [])
    .filter(
      (message): message is typeof message & { role: 'user' | 'assistant' } =>
        message.role === 'user' || message.role === 'assistant',
    )
    .map(
      (message): SavedChatMessage => ({
        id: message.id,
        role: message.role,
        content: message.content,
        createdAt: message.created_at,
      }),
    );
}

export async function renameSavedConversation(conversationId: string, title: string) {
  const cleanTitle = title.replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!cleanTitle) throw new Error('Give this chat a title first.');
  const { error } = await supabase
    .from('ai_chat_conversations')
    .update({ title: cleanTitle })
    .eq('id', conversationId);
  if (error) throw new Error('Could not rename this chat.');
  return cleanTitle;
}

export async function deleteSavedConversation(conversationId: string) {
  const { error } = await supabase.from('ai_chat_conversations').delete().eq('id', conversationId);
  if (error) throw new Error('Could not delete this chat.');
}
