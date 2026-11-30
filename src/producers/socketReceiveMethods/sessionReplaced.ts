import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  sessionReplaced as sharedSessionReplaced,
  clearSessionReplaced,
  createMemoryRejoinCredentialStorage,
  setRejoinCredentialStorage,
  SESSION_REPLACED_MESSAGE,
} from 'mediasfu-shared';
import type { SessionReplacedOptions } from 'mediasfu-shared';

export {
  wasSessionReplaced,
  clearSessionReplaced,
  SESSION_REPLACED_MESSAGE,
  rememberRejoinCredential,
  readRejoinCredential,
  readRejoinCredentialAsync,
  forgetRejoinCredential,
  setRejoinCredentialStorage,
  createMemoryRejoinCredentialStorage,
} from 'mediasfu-shared';
export type {
  SessionReplacedData,
  SessionReplacedOptions,
  StoredRejoinCredential,
  RejoinCredentialStorage,
} from 'mediasfu-shared';

let storageConfigured = false;

/**
 * Keeps rejoin credentials (participant-rejoin-v1) in AsyncStorage, so an app restart within 24 hours rejoins as the
 * same participant. Falls back to memory (this app session) if AsyncStorage is unavailable. On Expo web the default
 * per-tab `sessionStorage` is kept. Runs once, on import; apps can still choose their own store with
 * `setRejoinCredentialStorage`.
 */
export const configureRejoinCredentialStorage = (): void => {
  if (storageConfigured) return;
  storageConfigured = true;
  if (Platform.OS === 'web') return;
  try {
    const store = AsyncStorage as unknown as { getItem?: unknown; setItem?: unknown; removeItem?: unknown } | undefined;
    if (store && typeof store.getItem === 'function' && typeof store.setItem === 'function' && typeof store.removeItem === 'function') {
      setRejoinCredentialStorage(AsyncStorage);
      return;
    }
  } catch {
    // Fall through to memory.
  }
  setRejoinCredentialStorage(createMemoryRejoinCredentialStorage());
};

configureRejoinCredentialStorage();

/**
 * Handles the media socket's `session-replaced` event: a newer connection of this participant (another device, or
 * this app opened again) took over. Shows "You joined from another tab or device." with **Use this one** and never
 * rejoins on its own; the disconnect that follows shows no generic alert.
 *
 * **Use this one** calls `useThisOne` (the room components reconnect with the credentials this connection used). Without
 * `useThisOne`, only the message is shown. On Expo web the shared browser dialog is used (and the cancelable
 * `mediasfu:session-replaced` window event), since `Alert.alert` does nothing there.
 *
 * @example
 * ```typescript
 * socket.on('session-replaced', (data) => sessionReplaced({ data, showAlert, useThisOne: reconnect }));
 * ```
 */
export const sessionReplaced = async ({ data, showAlert, useThisOne }: SessionReplacedOptions): Promise<void> => {
  if (Platform.OS === 'web') {
    await sharedSessionReplaced({ data, showAlert, useThisOne });
    return;
  }
  await sharedSessionReplaced({
    data,
    useThisOne,
    // React Native has no DOM: the shared handler only marks the session as replaced and asks for the message.
    showAlert: (alert) => {
      try {
        Alert.alert(
          SESSION_REPLACED_MESSAGE,
          'This device left the room so the other one could stay.',
          useThisOne
            ? [
              { text: 'Close', style: 'cancel' },
              {
                text: 'Use this one',
                onPress: () => {
                  clearSessionReplaced();
                  useThisOne();
                },
              },
            ]
            : [{ text: 'OK' }],
        );
      } catch {
        showAlert?.(alert);
      }
    },
  });
};

