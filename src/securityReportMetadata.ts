import {NativeModules, Platform} from 'react-native';

/**
 * AppSealing custom metadata (Android only).
 *
 * Entries are written natively to the SharedPreferences file `dr_custom_metadata`,
 * which the sealed app adds to security reports as `customMetadata`.
 * Rules: at most 5 entries, key 1..64 UTF-8 bytes, string value 1..512 UTF-8 bytes.
 * Never store personal data (names, emails, phone numbers, tokens): use an opaque ID.
 */
type NativeSecurityReportMetadata = {
  setString(key: string, value: string): Promise<void>;
  setNumber(key: string, value: number): Promise<void>;
  setBoolean(key: string, value: boolean): Promise<void>;
  getString(key: string): Promise<string | null>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
};

const native: NativeSecurityReportMetadata | undefined =
  Platform.OS === 'android' ? NativeModules.SecurityReportMetadata : undefined;

const KEY_USER_UUID = 'userUuid';
const KEY_DEVICE_ID = 'generatedAndroidId';

function run(task: (m: NativeSecurityReportMetadata) => Promise<void>) {
  if (!native) {
    return Promise.resolve(); // iOS stores metadata elsewhere (see the iOS SDK docs)
  }
  return task(native).catch(err =>
    console.warn('SecurityReportMetadata write failed', err),
  );
}

const SecurityReportMetadata = {
  /**
   * Makes sure our own generated device ID is stored. Created once, then kept,
   * so every later report (including the launch report) carries the same value.
   * Returns the ID, or null on iOS / on error.
   */
  ensureDeviceId: async (): Promise<string | null> => {
    if (!native) {
      return null;
    }
    try {
      const existing = await native.getString(KEY_DEVICE_ID);
      if (existing) {
        return existing;
      }
      const id = demoUserUuid();
      await native.setString(KEY_DEVICE_ID, id);
      return id;
    } catch (err) {
      console.warn('SecurityReportMetadata write failed', err);
      return null;
    }
  },

  /** Call after a successful login, with an opaque user ID from your backend. */
  onLogin: (userUuid: string) =>
    run(m => m.setString(KEY_USER_UUID, userUuid)),

  /** Call on logout. Reports built after this no longer carry the ID. */
  onLogout: () => run(m => m.remove(KEY_USER_UUID)),

  /** Call at start-up when no user is logged in (e.g. after a backup restore). */
  clearAll: () => run(m => m.clear()),

  setString: (key: string, value: string) => run(m => m.setString(key, value)),
  setNumber: (key: string, value: number) => run(m => m.setNumber(key, value)),
  setBoolean: (key: string, value: boolean) =>
    run(m => m.setBoolean(key, value)),
  remove: (key: string) => run(m => m.remove(key)),
};

/** Random v4-style UUID (not cryptographically strong; fine as an opaque demo ID). */
/* eslint-disable no-bitwise */
export function demoUserUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/* eslint-enable no-bitwise */

export default SecurityReportMetadata;
