import { DAYS, SLOTS } from "./timetable.js";
import { AREAS } from "./mensa-config.js";
import { isCampusLocation } from "./campus-location.js";

const MAX_TOKEN_LENGTH = 16000;
const MAX_NAME_LENGTH = 60;
const VALID_EVENT_KEYS = new Set(DAYS.flatMap(day => SLOTS.map(slot => `${day}|${slot.id}`)));

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isMensaTable(value) {
  if (!isRecord(value) || typeof value.area !== "string" || typeof value.table !== "string") return false;
  const area = AREAS.find(item => item.id === value.area);
  return Boolean(area?.layout?.tables.some(table => table.id === value.table));
}

function validatePayload(payload) {
  if (!isRecord(payload) || payload.v !== 2 || !isRecord(payload.e)) return false;

  if (Object.entries(payload.e).some(([key, event]) =>
    !VALID_EVENT_KEYS.has(key)
    || !isRecord(event)
    || typeof event.title !== "string"
    || !event.title.trim()
    || event.title.length > 70
  )) return false;

  return (payload.c === null || isCampusLocation(payload.c))
    && (payload.m === null || isMensaTable(payload.m))
    && typeof payload.n === "string"
    && payload.n.length <= MAX_NAME_LENGTH;
}

export function encodeShareData({ events, location, mensa, name }) {
  const senderName = typeof name === "string" ? name.trim().slice(0, MAX_NAME_LENGTH) : "";
  const payload = JSON.stringify({ v: 2, e: events, c: location, m: mensa, n: senderName });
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
    return { events: payload.e, location: payload.c, mensa: payload.m, name: payload.n };
  } catch {
    throw new Error("This share link is invalid or has been changed.");
  }
}
