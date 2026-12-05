// Tiny "database" kept in localStorage so the app runs without a backend.
// Replace the functions in api.js with fetch() calls when you build the real API.
import { seed } from "../data/seed";

const KEY = "dental_db_v1";

export function load() {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const fresh = seed();
  save(fresh);
  return fresh;
}

export const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

export const nextId = (rows) => rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;

export const resetDb = () => localStorage.removeItem(KEY);
