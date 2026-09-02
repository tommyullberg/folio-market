"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();
const memoryFallback = new Map<string, boolean>();

function notifyKey(key: string): void {
  const keyListeners = listeners.get(key);
  if (!keyListeners) {
    return;
  }
  for (const listener of keyListeners) {
    listener();
  }
}

function readBoolean(key: string, defaultValue: boolean): boolean {
  if (typeof window === "undefined") {
    return defaultValue;
  }

  try {
    const stored = window.localStorage.getItem(key);
    if (stored === "true") {
      memoryFallback.set(key, true);
      return true;
    }
    if (stored === "false") {
      memoryFallback.set(key, false);
      return false;
    }
    return defaultValue;
  } catch {
    return memoryFallback.get(key) ?? defaultValue;
  }
}

function writeBoolean(key: string, value: boolean): void {
  memoryFallback.set(key, value);

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, value ? "true" : "false");
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  notifyKey(key);
}

function subscribeKey(key: string, callback: () => void): () => void {
  let keyListeners = listeners.get(key);
  if (!keyListeners) {
    keyListeners = new Set();
    listeners.set(key, keyListeners);
  }
  keyListeners.add(callback);

  if (typeof window === "undefined") {
    return () => {
      keyListeners.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === key) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    keyListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function usePersistedBoolean(
  storageKey: string,
  defaultValue: boolean,
): readonly [boolean, (next: boolean) => void, () => void] {
  const subscribe = useCallback(
    (callback: () => void) => subscribeKey(storageKey, callback),
    [storageKey],
  );

  const getSnapshot = useCallback(
    () => readBoolean(storageKey, defaultValue),
    [storageKey, defaultValue],
  );

  const getServerSnapshot = useCallback(() => defaultValue, [defaultValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (next: boolean) => {
      writeBoolean(storageKey, next);
    },
    [storageKey],
  );

  const toggle = useCallback(() => {
    writeBoolean(storageKey, !readBoolean(storageKey, defaultValue));
  }, [storageKey, defaultValue]);

  return [value, setValue, toggle] as const;
}
