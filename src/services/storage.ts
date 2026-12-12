import LegacyAsyncStorage from '@react-native-async-storage/async-storage';
import SQLiteStorage from 'expo-sqlite/kv-store';

/**
 * Reads from SQLite first, then migrates existing AsyncStorage data once.
 * Keeping the old package for this migration preserves data for existing installs.
 */
export async function getStoredValue(key: string) {
  const storedValue = await SQLiteStorage.getItem(key);
  if (storedValue !== null) return storedValue;

  const legacyValue = await LegacyAsyncStorage.getItem(key);
  if (legacyValue !== null) {
    await SQLiteStorage.setItem(key, legacyValue);
    await LegacyAsyncStorage.removeItem(key);
  }
  return legacyValue;
}

export function setStoredValue(key: string, value: string) {
  return SQLiteStorage.setItem(key, value);
}
