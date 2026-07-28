import * as SecureStore from 'expo-secure-store';

const storageError = (action: string, key: string, error: unknown) => {
  console.warn(`Secure storage ${action} failed for "${key}".`, error);
};

export const secureStorage = {
  async setString(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      storageError('write', key, error);
    }
  },
  async getString(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      storageError('read', key, error);
      return null;
    }
  },
  async remove(key: string) {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      storageError('remove', key, error);
    }
  },
  async setJson<T>(key: string, value: T) {
    await this.setString(key, JSON.stringify(value));
  },
  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.getString(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch (error) {
      storageError('parse', key, error);
      return null;
    }
  },
};
