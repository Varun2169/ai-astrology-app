import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  AppHeader,
  AppText,
  BottomNavigation,
  ScreenContainer,
} from '@/components/common';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import {
  deleteSavedConversation,
  listSavedConversations,
  loadSavedConversation,
  renameSavedConversation,
  type SavedConversation,
} from '@/services/supabase/chatHistoryService';
import { askVedicAstrologer, type VedicChatQuota } from '@/services/supabase/vedicChatService';
import { firstName } from '@/utils/profile';

const prompts = [
  { label: 'Career', icon: 'briefcase-outline' as const, question: 'What does my chart suggest about career right now?' },
  { label: 'Love', icon: 'heart-outline' as const, question: 'What does my chart suggest about love and relationships?' },
  { label: 'Today', icon: 'sunny-outline' as const, question: 'What is a practical focus for me today?' },
  { label: 'Growth', icon: 'leaf-outline' as const, question: 'What is a meaningful area of personal growth for me?' },
];

type ChatTurn = { id: string; role: 'user' | 'assistant'; content: string };

function conversationDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function AiChatScreen() {
  const profile = useAppStore((state) => state.profile);
  const session = useAuthStore((state) => state.session);
  const scrollRef = useRef<ScrollView>(null);
  const localTurnSequence = useRef(0);
  const [message, setMessage] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [conversationId, setConversationId] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [quota, setQuota] = useState<VedicChatQuota>();
  const [historyVisible, setHistoryVisible] = useState(false);
  const [savedChats, setSavedChats] = useState<SavedConversation[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [renameTarget, setRenameTarget] = useState<SavedConversation>();
  const [renameText, setRenameText] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const readyForContext = Boolean(
    session && profile.dateOfBirth && profile.birthCity && profile.birthTimeKnown && profile.birthTime,
  );

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [turns, isSending]);

  const refreshSavedChats = async () => {
    setIsLoadingHistory(true);
    try {
      setSavedChats(await listSavedConversations());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load saved chats.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const openHistory = () => {
    if (!session) return router.push('/auth');
    setHistoryVisible(true);
    void refreshSavedChats();
  };

  const sendMessage = async (suggestedMessage?: string) => {
    const question = (suggestedMessage ?? message).trim();
    if (!question || isSending) return;
    if (!session) return router.push('/auth');
    if (!readyForContext) return router.push('/onboarding/review');

    setError('');
    setMessage('');
    localTurnSequence.current += 1;
    const userTurn = {
      id: `local-user-${localTurnSequence.current}`,
      role: 'user' as const,
      content: question,
    };
    setTurns((current) => [...current, userTurn]);
    setIsSending(true);
    try {
      const result = await askVedicAstrologer(
        question,
        conversationId,
        turns.map(({ role, content }) => ({ role, content })),
      );
      setConversationId(result.conversationId);
      setQuota(result.quota);
      localTurnSequence.current += 1;
      setTurns((current) => [
        ...current,
        { id: `local-assistant-${localTurnSequence.current}`, role: 'assistant', content: result.reply },
      ]);
    } catch (sendError) {
      setTurns((current) => current.filter((turn) => turn.id !== userTurn.id));
      setError(sendError instanceof Error ? sendError.message : 'Could not send your question.');
    } finally {
      setIsSending(false);
    }
  };

  const startNewConversation = () => {
    setTurns([]);
    setConversationId(undefined);
    setMessage('');
    setError('');
  };

  const openSavedChat = async (chat: SavedConversation) => {
    setIsLoadingHistory(true);
    try {
      const savedTurns = await loadSavedConversation(chat.id);
      setConversationId(chat.id);
      setTurns(savedTurns.map((turn) => ({ id: turn.id, role: turn.role, content: turn.content })));
      setHistoryVisible(false);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not open this saved chat.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const deleteChat = (chat: SavedConversation) => {
    Alert.alert('Delete chat?', 'This removes the conversation and its saved messages.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await deleteSavedConversation(chat.id);
              if (conversationId === chat.id) startNewConversation();
              await refreshSavedChats();
            } catch (deleteError) {
              setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this chat.');
            }
          })();
        },
      },
    ]);
  };

  const saveRename = async () => {
    if (!renameTarget || isSavingName) return;
    setIsSavingName(true);
    try {
      await renameSavedConversation(renameTarget.id, renameText);
      setRenameTarget(undefined);
      await refreshSavedChats();
    } catch (renameError) {
      setError(renameError instanceof Error ? renameError.message : 'Could not rename this chat.');
    } finally {
      setIsSavingName(false);
    }
  };

  return (
    <ScreenContainer scroll={false} contentStyle={styles.screen}>
      <AppHeader
        initial={firstName(profile).slice(0, 1)}
        subtitle={readyForContext ? 'Your saved astrology space' : 'Birth profile needed'}
        onProfilePress={() => router.push(session ? '/account' : '/auth')}
      />

      <View style={styles.chatTopbar}>
        <View style={styles.guideIdentity}>
          <View style={styles.guideAvatar}>
            <Ionicons name="sparkles" size={19} color={theme.colors.gold} />
          </View>
          <View>
            <AppText variant="label">Astra guide</AppText>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <AppText variant="caption" color="textMuted">Chart context connected</AppText>
            </View>
          </View>
        </View>
        <View style={styles.topActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Saved chats" style={styles.iconButton} onPress={openHistory}>
            <Ionicons name="time-outline" size={20} color={theme.colors.text} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Start new chat" style={styles.iconButton} onPress={startNewConversation}>
            <Ionicons name="create-outline" size={20} color={theme.colors.text} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {turns.length === 0 ? (
          <View style={styles.welcome}>
            <View style={styles.welcomeOrb}>
              <Ionicons name="moon" size={34} color={theme.colors.gold} />
            </View>
            <AppText variant="heading" align="center">A quiet space for your questions</AppText>
            <AppText color="textMuted" align="center">
              Your guide uses your saved chart, never a generic zodiac profile.
            </AppText>
            <View style={styles.promptGrid}>
              {prompts.map((prompt) => (
                <Pressable
                  key={prompt.label}
                  accessibilityRole="button"
                  accessibilityLabel={`Ask about ${prompt.label}`}
                  style={styles.prompt}
                  onPress={() => void sendMessage(prompt.question)}
                >
                  <Ionicons name={prompt.icon} size={18} color={theme.colors.gold} />
                  <AppText variant="caption">{prompt.label}</AppText>
                </Pressable>
              ))}
            </View>
            {!readyForContext ? (
              <Pressable style={styles.profileNudge} onPress={() => router.push('/onboarding/review')}>
                <Ionicons name="information-circle-outline" size={20} color={theme.colors.gold} />
                <AppText color="textMuted" style={styles.flex}>Add your birth details to begin a personal reading.</AppText>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <>
            <AppText variant="caption" color="textMuted" align="center">Private, chart-grounded conversation</AppText>
            {turns.map((turn) => (
              <View key={turn.id} style={[styles.messageRow, turn.role === 'user' && styles.userRow]}>
                {turn.role === 'assistant' ? (
                  <View style={styles.messageAvatar}>
                    <Ionicons name="sparkles" size={14} color={theme.colors.gold} />
                  </View>
                ) : null}
                <View style={[styles.bubble, turn.role === 'user' ? styles.userBubble : styles.guideBubble]}>
                  <AppText variant="caption" color={turn.role === 'user' ? 'background' : 'goldSoft'}>
                    {turn.role === 'user' ? 'YOU' : 'ASTRA GUIDE'}
                  </AppText>
                  <AppText color={turn.role === 'user' ? 'background' : 'text'}>{turn.content}</AppText>
                </View>
              </View>
            ))}
            {isSending ? (
              <View style={styles.messageRow}>
                <View style={styles.messageAvatar}>
                  <Ionicons name="sparkles" size={14} color={theme.colors.gold} />
                </View>
                <View style={[styles.bubble, styles.guideBubble, styles.typingBubble]}>
                  <AppText variant="caption" color="goldSoft">ASTRA GUIDE</AppText>
                  <View style={styles.typingRow}>
                    <View style={styles.typingDot} /><View style={styles.typingDot} /><View style={styles.typingDot} />
                    <AppText color="textMuted">Reading your chart</AppText>
                  </View>
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {error ? <AppText color="error" style={styles.error}>{error}</AppText> : null}
      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Ask your guide"
          editable={readyForContext && !isSending}
          multiline
          maxLength={3400}
          placeholder={readyForContext ? 'Ask anything about your chart…' : 'Complete your birth profile first'}
          placeholderTextColor={theme.colors.textMuted}
          value={message}
          onChangeText={setMessage}
          style={styles.composerInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send question"
          disabled={!message.trim() || isSending || !readyForContext}
          style={({ pressed }) => [styles.sendButton, (!message.trim() || isSending || !readyForContext || pressed) && styles.sendButtonInactive]}
          onPress={() => void sendMessage()}
        >
          <Ionicons name={isSending ? 'hourglass-outline' : 'arrow-up'} size={22} color={theme.colors.background} />
        </Pressable>
      </View>
      <View style={styles.composerFooter}>
        <AppText variant="caption" color="textMuted">Astrology is reflective guidance, not certainty.</AppText>
        {quota ? <AppText variant="caption" color="gold">{quota.remaining} messages left today</AppText> : null}
      </View>
      <BottomNavigation active="ai" authenticated={Boolean(session)} />

      <Modal visible={historyVisible} animationType="slide" transparent onRequestClose={() => setHistoryVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.historySheet}>
            <View style={styles.sheetHeader}>
              <View>
                <AppText variant="heading">Saved readings</AppText>
                <AppText variant="caption" color="textMuted">Private to your account</AppText>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close saved chats" style={styles.iconButton} onPress={() => setHistoryVisible(false)}>
                <Ionicons name="close" size={22} color={theme.colors.text} />
              </Pressable>
            </View>
            <Pressable style={styles.newChatButton} onPress={() => { startNewConversation(); setHistoryVisible(false); }}>
              <Ionicons name="add" size={20} color={theme.colors.background} />
              <AppText variant="label" color="background">New reading</AppText>
            </Pressable>
            <ScrollView contentContainerStyle={styles.historyList} showsVerticalScrollIndicator={false}>
              {isLoadingHistory ? <AppText color="textMuted" align="center">Loading your chats…</AppText> : null}
              {!isLoadingHistory && savedChats.length === 0 ? (
                <View style={styles.emptyHistory}>
                  <Ionicons name="chatbubble-ellipses-outline" size={28} color={theme.colors.violetSoft} />
                  <AppText variant="label">No saved readings yet</AppText>
                  <AppText color="textMuted" align="center">Your conversations will appear here after your first complete response.</AppText>
                </View>
              ) : null}
              {savedChats.map((chat) => (
                <View key={chat.id} style={styles.historyItem}>
                  <Pressable style={styles.historyOpen} onPress={() => void openSavedChat(chat)}>
                    <View style={styles.historyIcon}><Ionicons name="sparkles" size={15} color={theme.colors.gold} /></View>
                    <View style={styles.historyCopy}>
                      <AppText variant="label" numberOfLines={1}>{chat.title}</AppText>
                      <AppText variant="caption" color="textMuted">{conversationDate(chat.lastMessageAt)}</AppText>
                    </View>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`More options for ${chat.title}`} style={styles.moreButton} onPress={() => { setRenameTarget(chat); setRenameText(chat.title); }}>
                    <Ionicons name="ellipsis-horizontal" size={19} color={theme.colors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(renameTarget)} animationType="fade" transparent onRequestClose={() => setRenameTarget(undefined)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.renameCard}>
            <AppText variant="subheading">Name this reading</AppText>
            <TextInput value={renameText} onChangeText={setRenameText} maxLength={100} autoFocus style={styles.renameInput} placeholder="Reading name" placeholderTextColor={theme.colors.textMuted} />
            <View style={styles.renameActions}>
              <Pressable style={styles.textAction} onPress={() => setRenameTarget(undefined)}><AppText color="textMuted">Cancel</AppText></Pressable>
              <Pressable style={styles.deleteAction} onPress={() => renameTarget && deleteChat(renameTarget)}><AppText color="error">Delete</AppText></Pressable>
              <Pressable style={styles.saveAction} onPress={() => void saveRename()}><AppText color="background">Save</AppText></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: theme.spacing.sm, paddingBottom: theme.spacing.sm },
  chatTopbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: theme.spacing.sm, marginBottom: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.md, backgroundColor: 'rgba(23, 29, 51, 0.74)', borderWidth: 1, borderColor: 'rgba(156, 59, 195, 0.28)' },
  guideIdentity: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  guideAvatar: { width: 42, height: 42, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(156, 59, 195, 0.3)', borderWidth: 1, borderColor: 'rgba(255, 210, 31, 0.42)' },
  statusRow: { flexDirection: 'row', gap: 5, alignItems: 'center', marginTop: 2 },
  statusDot: { width: 7, height: 7, borderRadius: theme.radius.pill, backgroundColor: theme.colors.success },
  topActions: { flexDirection: 'row', gap: theme.spacing.xs },
  iconButton: { width: 42, height: 42, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.055)' },
  messages: { flexGrow: 1, gap: theme.spacing.md, paddingBottom: theme.spacing.md },
  welcome: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: theme.spacing.md, paddingHorizontal: theme.spacing.lg },
  welcomeOrb: { width: 78, height: 78, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 210, 31, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 210, 31, 0.26)' },
  promptGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.sm },
  prompt: { width: '48.6%', minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.sm, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  profileNudge: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.sm, backgroundColor: 'rgba(255, 210, 31, 0.07)' },
  flex: { flex: 1 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.sm },
  userRow: { justifyContent: 'flex-end' },
  messageAvatar: { width: 30, height: 30, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(156, 59, 195, 0.28)' },
  bubble: { maxWidth: '86%', gap: theme.spacing.xs, padding: theme.spacing.md, borderRadius: theme.radius.md },
  userBubble: { backgroundColor: theme.colors.gold, borderBottomRightRadius: theme.radius.sm },
  guideBubble: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: 'rgba(156, 59, 195, 0.48)', borderBottomLeftRadius: theme.radius.sm },
  typingBubble: { minWidth: 210 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  typingDot: { width: 6, height: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.gold },
  error: { marginBottom: theme.spacing.xs },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.sm, padding: theme.spacing.sm, borderRadius: theme.radius.md, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: 'rgba(23, 29, 51, 0.98)' },
  composerInput: { flex: 1, minHeight: 44, maxHeight: 112, paddingHorizontal: theme.spacing.sm, paddingTop: 10, paddingBottom: 8, color: theme.colors.text, fontSize: theme.typography.body, textAlignVertical: 'top' },
  sendButton: { width: 44, height: 44, marginBottom: 2, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.gold },
  sendButtonInactive: { opacity: 0.43 },
  composerFooter: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm, paddingTop: theme.spacing.xs, paddingBottom: theme.spacing.xs },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: theme.colors.overlay },
  historySheet: { maxHeight: '82%', gap: theme.spacing.md, padding: theme.spacing.lg, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  newChatButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.spacing.sm, minHeight: 50, borderRadius: theme.radius.sm, backgroundColor: theme.colors.gold },
  historyList: { gap: theme.spacing.sm, paddingBottom: theme.spacing.lg },
  emptyHistory: { alignItems: 'center', gap: theme.spacing.sm, paddingVertical: theme.spacing.xxl, paddingHorizontal: theme.spacing.lg },
  historyItem: { flexDirection: 'row', alignItems: 'center', borderRadius: theme.radius.sm, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: 'rgba(57, 65, 91, 0.72)' },
  historyOpen: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, minHeight: 70, paddingHorizontal: theme.spacing.md },
  historyIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: theme.radius.pill, backgroundColor: 'rgba(255, 210, 31, 0.09)' },
  historyCopy: { flex: 1, gap: 2 },
  moreButton: { width: 48, height: 56, alignItems: 'center', justifyContent: 'center' },
  renameCard: { margin: theme.spacing.lg, gap: theme.spacing.md, padding: theme.spacing.lg, borderRadius: theme.radius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  renameInput: { minHeight: 50, paddingHorizontal: theme.spacing.md, borderRadius: theme.radius.sm, borderWidth: 1, borderColor: theme.colors.border, color: theme.colors.text, fontSize: theme.typography.body, backgroundColor: theme.colors.background },
  renameActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: theme.spacing.md },
  textAction: { padding: theme.spacing.sm },
  deleteAction: { padding: theme.spacing.sm },
  saveAction: { paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm, borderRadius: theme.radius.sm, backgroundColor: theme.colors.gold },
});
