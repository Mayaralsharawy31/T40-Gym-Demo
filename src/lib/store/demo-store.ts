"use client";

import { useSyncExternalStore } from "react";
import type { DemoState } from "@/types";
import { createSeedState, DEMO_STATE_VERSION } from "@/data/seed";

/**
 * A tiny client-side "backend" for the demo.
 *
 * - All three interfaces read and write ONE state object.
 * - It is persisted to localStorage, so changes survive reloads.
 * - Changes in one browser tab show up live in the others (storage event),
 *   e.g. book a class in the member app and watch it appear in the dashboard.
 * - resetDemo() restores the seed data before a presentation.
 */

const STORAGE_KEY = "t40-demo-state";

type Listener = () => void;
const listeners = new Set<Listener>();
let state: DemoState | null = null;

function load(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === DEMO_STATE_VERSION) return parsed;
    }
  } catch {
    /* corrupted storage: fall through to a fresh seed */
  }
  const seeded = createSeedState();
  persist(seeded);
  return seeded;
}

function persist(next: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: the demo still works in memory */
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = e.newValue ? (JSON.parse(e.newValue) as DemoState) : load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): DemoState {
  if (!state) state = load();
  return state;
}

/** On the server there is no localStorage: components render a loading state. */
function getServerSnapshot(): DemoState | null {
  return null;
}

/** Read the whole demo state. Returns null during server render / first paint. */
export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Apply an immutable update, persist it and notify every subscriber. */
export function updateState(recipe: (draft: DemoState) => DemoState) {
  const next = recipe(getSnapshot());
  state = next;
  persist(next);
  emit();
}

export function resetDemo() {
  state = createSeedState();
  persist(state);
  emit();
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
