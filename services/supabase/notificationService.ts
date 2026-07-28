import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { supabase } from '@/lib/supabase';

const CHANNEL_ID = 'daily-guidance';

export type NotificationPreferences = {
  dailyHoroscopeEnabled: boolean;
  dailyAiInsightEnabled: boolean;
  readingRemindersEnabled: boolean;
  reminderTime: string;
  timezone: string | null;
};

const defaults: NotificationPreferences = {
  dailyHoroscopeEnabled: false,
  dailyAiInsightEnabled: false,
  readingRemindersEnabled: false,
  reminderTime: '09:00',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function parseTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  const hour = Number(match?.[1]);
  const minute = Number(match?.[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 ? { hour, minute } : { hour: 9, minute: 0 };
}

export async function getNotificationPreferences(userId: string) {
  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return defaults;
  return {
    dailyHoroscopeEnabled: data.daily_horoscope_enabled,
    dailyAiInsightEnabled: data.daily_ai_insight_enabled,
    readingRemindersEnabled: data.reading_reminders_enabled,
    reminderTime: data.reminder_time.slice(0, 5),
    timezone: data.timezone,
  } satisfies NotificationPreferences;
}

export async function saveNotificationPreferences(userId: string, preferences: NotificationPreferences) {
  const { error } = await supabase.from('notification_preferences').upsert({
    user_id: userId,
    daily_horoscope_enabled: preferences.dailyHoroscopeEnabled,
    daily_ai_insight_enabled: preferences.dailyAiInsightEnabled,
    reading_reminders_enabled: preferences.readingRemindersEnabled,
    reminder_time: `${preferences.reminderTime}:00`,
    timezone: preferences.timezone,
  });
  if (error) throw error;
}

export async function applyLocalReminder(preferences: NotificationPreferences) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!preferences.dailyHoroscopeEnabled && !preferences.dailyAiInsightEnabled) return 'disabled';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily guidance',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const existing = await Notifications.getPermissionsAsync();
  const permission = existing.granted ? existing : await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Notification permission was not granted. You can enable it in device settings.');
  const { hour, minute } = parseTime(preferences.reminderTime);
  const label = preferences.dailyAiInsightEnabled ? 'AI insight' : 'horoscope';
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Your cosmic note is ready',
      body: `Open AI Astrology for today’s ${label}.`,
      data: { destination: '/horoscope' },
      ...(Platform.OS === 'android' ? { android: { channelId: CHANNEL_ID } } : {}),
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
  return 'scheduled';
}
