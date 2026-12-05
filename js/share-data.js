import { DAYS, SLOTS } from "./timetable.js";
import { AREAS } from "./mensa-config.js";

const CAMPUS_BOUNDS = [[48.95, 8.30], [49.07, 8.50]];
const MAX_TOKEN_LENGTH = 16000;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isCampusLocation(value) {
  return Array.isArray(value)
    && value.length === 2
    && value.every(Number.isFinite)
    && value[0] >= CAMPUS_BOUNDS[0][0]
    && value[0] <= CAMPUS_BOUNDS[1][0]
    && value[1] >= CAMPUS_BOUNDS[0][1]
    && value[1] <= CAMPUS_BOUNDS[1][1];
}

function isMensaTable(value) {
  if (!isRecord(value) || typeof value.area !== "string" || typeof value.table !== "string") return false;
  const area = AREAS.find(item => item.id === value.area);
  return Boolean(area?.layout?.tables.some(table => table.id === value.table));
}

function validatePayload(payload) {
  if (!isRecord(payload) || payload.v !== 1 || !isRecord(payload.e)) return false;

  const validKeys = new Set(DAYS.flatMap(day => SLOTS.map(slot => `${day}|${slot.id}`)));
  if (Object.entries(payload.e).some(([key, event]) =>
    !validKeys.has(key)
    || !isRecord(event)
    || typeof event.title !== "string"
    || !event.title.trim()
    || event.title.length > 70
  )) return false;

  return (payload.c === null || isCampusLocation(payload.c))
    && (payload.m === null || isMensaTable(payload.m));
}

export function encodeShareData({ events, location, mensa }) {
  const payload = JSON.stringify({ v: 1, e: events, c: location, m: mensa });
  const bytes = new TextEncoder().encode(payload);
  const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join("");
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodeShareData(token) {
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH || !/^[A-Za-z0-9_-]+$/.test(token)) {
    throw new Error("This share link is invalid or too long.");
  }

  try {
    const base64 = token.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (!validatePayload(payload)) throw new Error("Invalid share data.");
    return { events: payload.e, location: payload.c, mensa: payload.m };
  } catch {
    throw new Error("This share link is invalid or has been changed.");
  }
}
