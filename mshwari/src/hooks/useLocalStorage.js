import { useSyncExternalStore } from "react";

const values = new Map();
const listeners = new Map();

// Drafts stay in memory while navigating; persistence belongs to the future API.
export function useLocalStorage(key, initialValue) {
  if (!values.has(key)) values.set(key, initialValue);
  const subscribe = (listener) => {
    const group = listeners.get(key) || new Set();
    group.add(listener);
    listeners.set(key, group);
    return () => group.delete(listener);
  };
  const value = useSyncExternalStore(subscribe, () => values.get(key), () => initialValue);
  const setValue = (next) => {
    values.set(key, typeof next === "function" ? next(values.get(key)) : next);
    listeners.get(key)?.forEach((listener) => listener());
  };
  return [value, setValue];
}
