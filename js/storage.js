const STORAGE_KEY = "weekly-planner-events-v1";

/** Read saved events safely; malformed or unavailable storage returns an empty object. */
export function loadEvents() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** Persist the complete event map in this browser. */
export function saveEvents(events) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    return true;
  } catch {
    return false;
  }
}

const MENSA_TABLE_KEY = "weekly-planner-mensa-table-v1";
const CAMPUS_LOCATION_KEY = "weekly-planner-map-location-v1";
const CAMPUS_BOUNDS = [[48.95, 8.30], [49.07, 8.50]];

/** Read the saved campus coordinates or null when unavailable or invalid. */
export function loadCampusLocation() {
  try {
    const location = JSON.parse(localStorage.getItem(CAMPUS_LOCATION_KEY));
    return Array.isArray(location)
      && location.length === 2
      && location.every(Number.isFinite)
      && location[0] >= CAMPUS_BOUNDS[0][0]
      && location[0] <= CAMPUS_BOUNDS[1][0]
      && location[1] >= CAMPUS_BOUNDS[0][1]
      && location[1] <= CAMPUS_BOUNDS[1][1]
      ? location
      : null;
  } catch {
    return null;
  }
}

/** Read the saved Mensa table ({ area, table }) or null. */
export function loadMensaTable() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MENSA_TABLE_KEY) || "null");
    return parsed && typeof parsed.area === "string" && typeof parsed.table === "string"
      ? { area: parsed.area, table: parsed.table }
      : null;
  } catch {
    return null;
  }
}

/** Persist the chosen table; pass null to clear it. */
export function saveMensaTable(table) {
  try {
    if (table) localStorage.setItem(MENSA_TABLE_KEY, JSON.stringify(table));
    else localStorage.removeItem(MENSA_TABLE_KEY);
    return true;
  } catch {
    return false;
  }
}
