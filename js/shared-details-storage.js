const STORAGE_KEY = "weekly-planner-shared-details-v1";
const NAMES_KEY = "weekly-planner-share-names-v1";

export function loadShareNames() {
  try {
    const names = JSON.parse(localStorage.getItem(NAMES_KEY) || "{}");
    return {
      sender: typeof names.sender === "string" ? names.sender.slice(0, 60) : "",
    };
  } catch {
    return { sender: "" };
  }
}

export function saveShareNames(names) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify({ sender: names.sender.slice(0, 60) }));
    return true;
  } catch {
    return false;
  }
}

function isSavedDetail(value) {
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && Boolean(value.id)
    && typeof value.name === "string"
    && Boolean(value.name.trim())
    && value.name.length <= 60
    && typeof value.token === "string"
    && value.token.length <= 16000;
}

export function loadSharedDetails() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(isSavedDetail) : [];
  } catch {
    return [];
  }
}

export function saveSharedDetails(details) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(details));
    return true;
  } catch {
    return false;
  }
}
