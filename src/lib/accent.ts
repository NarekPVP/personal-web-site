import { useSyncExternalStore } from "react";

export const ACCENTS = ["apricot", "pomegranate", "sevan"] as const;
export type Accent = (typeof ACCENTS)[number];

const KEY = "accent";
const listeners = new Set<() => void>();
const isAccent = (value: unknown): value is Accent => ACCENTS.includes(value as Accent);

const read = (): Accent => {
  try {
    const saved = localStorage.getItem(KEY);
    return isAccent(saved) ? saved : "apricot";
  } catch {
    return "apricot";
  }
};

let current: Accent | undefined;
const snapshot = () => (current ??= read());

export const setAccent = (accent: Accent) => {
  current = accent;
  try {
    localStorage.setItem(KEY, accent);
  } catch {
    // Storage blocked: the choice lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useAccent = () => useSyncExternalStore<Accent>(subscribe, snapshot, () => "apricot");
