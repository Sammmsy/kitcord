import { loadEvents, loadMensaTable } from "./storage.js";
import { loadCampusLocation } from "./share-storage.js";
import { DAYS, SLOTS } from "./timetable.js";
import { AREAS } from "./mensa-config.js";
import { decodeShareData, encodeShareData } from "./share-data.js";

const elements = {
  createSection: document.querySelector("#create-share"),
  sharedSection: document.querySelector("#shared-details"),
  shareCode: document.querySelector("#share-code"),
  sharedCode: document.querySelector("#shared-code"),
  copyButton: document.querySelector("#copy-share-code"),
  copyStatus: document.querySelector("#copy-status"),
  shareSummary: document.querySelector("#share-summary"),
  viewSharedButton: document.querySelector("#view-shared-code"),
  legacyShareForm: document.querySelector("#open-share-form"),
  openShareStatus: document.querySelector("#open-share-status"),
  sharedStatus: document.querySelector("#shared-status"),
  sharedContent: document.querySelector("#shared-content"),
  backButton: document.querySelector("#back-to-share"),
};

function addDetail(title, content) {
  const section = document.createElement("section");
  section.className = "share-detail";

  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading, content);
  elements.sharedContent.append(section);
}

function addListDetail(title, items, emptyMessage) {
  const list = document.createElement("ul");
  const entries = items.length ? items : [emptyMessage];
  for (const item of entries) {
    const row = document.createElement("li");
    row.textContent = item;
    list.append(row);
  }
  addDetail(title, list);
}

function renderTimetable(events) {
  for (const day of DAYS) {
    const items = SLOTS.flatMap(slot => {
      const event = events[`${day}|${slot.id}`];
      return event ? [`${slot.start}–${slot.end} · ${event.title}`] : [];
    });
    addListDetail(day, items, "No events");
  }
}

function renderCampusLocation(location) {
  if (!location) {
    addListDetail("Campus location", [], "No location shared");
    return;
  }

  const [latitude, longitude] = location;
  const details = document.createElement("p");
  details.append(`${latitude.toFixed(5)}, ${longitude.toFixed(5)} `);

  const mapLink = document.createElement("a");
  mapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`;
  mapLink.target = "_blank";
  mapLink.rel = "noopener noreferrer";
  mapLink.textContent = "Open in map";
  details.append(mapLink);
  addDetail("Campus location", details);
}

function renderMensaSeat(mensa) {
  if (!mensa) {
    addListDetail("Mensa seat", [], "No seat shared");
    return;
  }

  const area = AREAS.find(item => item.id === mensa.area);
  const seat = document.createElement("p");
  seat.textContent = `${area.name} · Table ${mensa.table}`;
  addDetail("Mensa seat", seat);
}

function renderSharedDetails(data) {
  elements.sharedContent.replaceChildren();
  renderTimetable(data.events);
  renderCampusLocation(data.location);
  renderMensaSeat(data.mensa);
}

function showSharedData(token) {
  try {
    const data = decodeShareData(token);
    renderSharedDetails(data);
    elements.sharedStatus.textContent = "This information was shared with you.";
    elements.sharedContent.hidden = false;
    elements.createSection.hidden = true;
    elements.sharedSection.hidden = false;
  } catch (error) {
    elements.openShareStatus.textContent = error.message;
    elements.sharedCode.focus();
  }
}

function getSavedShareData() {
  return {
    events: loadEvents(),
    location: loadCampusLocation(),
    mensa: loadMensaTable(),
  };
}

function updateShareCode() {
  const data = getSavedShareData();
  const eventCount = Object.keys(data.events).length;
  const hasLocation = Boolean(data.location);
  const hasMensaSeat = Boolean(data.mensa);
  const hasShareableData = eventCount > 0 || hasLocation || hasMensaSeat;

  elements.shareCode.value = encodeShareData(data);
  elements.shareSummary.textContent = hasShareableData
    ? `Ready to share ${eventCount} timetable event${eventCount === 1 ? "" : "s"}${hasLocation ? ", your campus location" : ""}${hasMensaSeat ? ", and your mensa seat" : ""}.`
    : "Nothing is saved to share yet. You can still create a code, and update it after saving your details.";
}

async function copyShareCode() {
  try {
    await navigator.clipboard.writeText(elements.shareCode.value);
    elements.copyStatus.textContent = "Share code copied.";
  } catch (error) {
    console.error("Could not copy share code", error);
    elements.shareCode.focus();
    elements.shareCode.select();
    elements.copyStatus.textContent = "Could not access the clipboard. Select and copy the code above.";
  }
}

function openSharedCode(event) {
  event.preventDefault();
  elements.openShareStatus.textContent = "";

  const token = elements.sharedCode.value.replace(/\s+/g, "");
  if (!token) {
    elements.openShareStatus.textContent = "Paste a share code first.";
    elements.sharedCode.focus();
    return;
  }
  showSharedData(token);
}

function showShareForm() {
  elements.sharedSection.hidden = true;
  elements.createSection.hidden = false;
}

const shareToken = new URLSearchParams(location.hash.slice(1)).get("share");
if (shareToken) showSharedData(shareToken);

updateShareCode();
elements.copyButton.addEventListener("click", copyShareCode);
if (elements.viewSharedButton) {
  elements.viewSharedButton.addEventListener("click", openSharedCode);
} else if (elements.legacyShareForm) {
  elements.legacyShareForm.addEventListener("submit", openSharedCode);
}
elements.backButton.addEventListener("click", showShareForm);
