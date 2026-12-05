import { loadEvents, loadMensaTable } from "./storage.js";
import { loadCampusLocation } from "./share-storage.js";
import {
  loadShareNames,
  loadSharedDetails,
  saveShareNames,
  saveSharedDetails,
} from "./shared-details-storage.js";
import { DAYS, SLOTS } from "./timetable.js";
import { AREAS } from "./mensa-config.js";
import { decodeShareData, encodeShareData } from "./share-data.js?v=2";

const SVG_NS = "http://www.w3.org/2000/svg";

const elements = {
  createSection: document.querySelector("#create-share"),
  sharedSection: document.querySelector("#shared-details"),
  shareCode: document.querySelector("#share-code"),
  senderName: document.querySelector("#sender-name"),
  sharedCode: document.querySelector("#shared-code"),
  recipientName: document.querySelector("#recipient-name"),
  copyButton: document.querySelector("#copy-share-code"),
  copyStatus: document.querySelector("#copy-status"),
  shareSummary: document.querySelector("#share-summary"),
  nameStorageStatus: document.querySelector("#name-storage-status"),
  saveCodeButton: document.querySelector("#save-share-code"),
  saveCodeStatus: document.querySelector("#save-code-status"),
  sharedStatus: document.querySelector("#shared-status"),
  sharedContent: document.querySelector("#shared-content"),
  saveSharedPanel: document.querySelector("#save-shared-panel"),
  sharedName: document.querySelector("#shared-name"),
  saveSharedButton: document.querySelector("#save-shared-details"),
  saveSharedStatus: document.querySelector("#save-shared-status"),
  savedSharesEmpty: document.querySelector("#saved-shares-empty"),
  savedSharesList: document.querySelector("#saved-shares-list"),
  savedSharesStatus: document.querySelector("#saved-shares-status"),
  deleteAllSharesButton: document.querySelector("#delete-all-shares"),
  backButton: document.querySelector("#back-to-share"),
};

let savedDetails = loadSharedDetails();
const rememberedNames = loadShareNames();

function addDetail(parent, title, content, className = "") {
  const section = document.createElement("section");
  section.className = `share-detail${className ? ` ${className}` : ""}`;

  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading, content);
  parent.append(section);
}

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

function renderTimetable(events, container) {
  const wrapper = document.createElement("div");
  wrapper.className = "shared-timetable-wrap";

  const table = document.createElement("table");
  table.className = "shared-timetable";
  table.setAttribute("aria-label", "Shared weekly timetable");

  const header = document.createElement("thead");
  const headerRow = document.createElement("tr");
  const timeHeading = document.createElement("th");
  timeHeading.scope = "col";
  timeHeading.textContent = "Time";
  headerRow.append(timeHeading);

  for (const day of DAYS) {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = day.slice(0, 3);
    headerRow.append(heading);
  }
  header.append(headerRow);
  table.append(header);

  const body = document.createElement("tbody");
  for (const slot of SLOTS) {
    const row = document.createElement("tr");
    const time = document.createElement("th");
    time.scope = "row";
    time.textContent = `${slot.start}–${slot.end}`;
    row.append(time);

    for (const day of DAYS) {
      const cell = document.createElement("td");
      const event = events[`${day}|${slot.id}`];
      if (event) {
        cell.className = "has-shared-event";
        cell.textContent = event.title;
        cell.title = `${day}, ${slot.start}–${slot.end}: ${event.title}`;
      } else {
        cell.className = "shared-free-slot";
        cell.setAttribute("aria-label", `${day}, ${slot.start}–${slot.end}: free`);
      }
      row.append(cell);
    }

    body.append(row);
  }
  table.append(body);
  wrapper.append(table);
  addDetail(container, "Timetable", wrapper, "shared-timetable-detail");
}

function renderCampusLocation(location, container) {
  if (!location) {
    const empty = document.createElement("p");
    empty.className = "shared-empty";
    empty.textContent = "No location shared";
    addDetail(container, "Campus location", empty, "shared-campus-detail");
    return;
  }

  const [latitude, longitude] = location;
  const map = createSvgElement("svg", {
    viewBox: "0 0 320 150",
    class: "shared-campus-map",
    role: "img",
    "aria-label": "Shared location on the KIT campus",
  });
  map.append(createSvgElement("rect", { x: 0, y: 0, width: 320, height: 150, rx: 12, class: "shared-campus-ground" }));

  for (let x = 40; x < 320; x += 40) {
    map.append(createSvgElement("path", { d: `M ${x} 0 V 150`, class: "shared-campus-grid" }));
  }
  for (let y = 30; y < 150; y += 30) {
    map.append(createSvgElement("path", { d: `M 0 ${y} H 320`, class: "shared-campus-grid" }));
  }

  const x = 12 + ((longitude - 8.30) / 0.20) * 296;
  const y = 12 + ((49.07 - latitude) / 0.12) * 126;
  map.append(createSvgElement("circle", { cx: x, cy: y, r: 12, class: "shared-campus-pin-halo" }));
  map.append(createSvgElement("circle", { cx: x, cy: y, r: 6, class: "shared-campus-pin" }));

  const details = document.createElement("div");
  details.className = "shared-location-details";
  const coordinates = document.createElement("p");
  coordinates.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

  const mapLink = document.createElement("a");
  mapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`;
  mapLink.target = "_blank";
  mapLink.rel = "noopener noreferrer";
  mapLink.textContent = "Open in map";
  details.append(coordinates, mapLink);

  const content = document.createElement("div");
  content.className = "shared-campus-view";
  content.append(map, details);
  addDetail(container, "Campus location", content, "shared-campus-detail");
}

function renderMensaSeat(mensa, container) {
  if (!mensa) {
    const empty = document.createElement("p");
    empty.className = "shared-empty";
    empty.textContent = "No seat shared";
    addDetail(container, "Mensa seat", empty, "shared-mensa-detail");
    return;
  }

  const area = AREAS.find(item => item.id === mensa.area);
  const map = createSvgElement("svg", {
    viewBox: `0 0 ${area.layout.width} ${area.layout.height}`,
    class: "shared-mensa-map",
    role: "img",
    "aria-label": `${area.name} floor plan with table ${mensa.table} highlighted`,
  });

  for (const block of area.layout.blocks) {
    map.append(createSvgElement("rect", {
      x: block.x, y: block.y, width: block.w, height: block.h,
      rx: 3, class: "shared-mensa-block",
    }));
  }
  for (const [x1, y1, x2, y2] of area.layout.walls) {
    map.append(createSvgElement("line", { x1, y1, x2, y2, class: "shared-mensa-wall" }));
  }

  for (const table of area.layout.tables) {
    const selected = table.id === mensa.table;
    const shape = table.shape === "round"
      ? createSvgElement("circle", { cx: table.cx, cy: table.cy, r: table.r })
      : createSvgElement("rect", { x: table.x, y: table.y, width: table.w, height: table.h, rx: 3 });
    shape.setAttribute("class", `shared-mensa-table${selected ? " is-selected" : ""}`);
    if (selected) {
      const centerX = table.shape === "round" ? table.cx : table.x + table.w / 2;
      const centerY = table.shape === "round" ? table.cy : table.y + table.h / 2;
      const label = createSvgElement("text", {
        x: centerX, y: centerY, class: "shared-mensa-label",
        "text-anchor": "middle", "dominant-baseline": "central",
      });
      label.textContent = table.id;
      map.append(shape, label);
    } else {
      map.append(shape);
    }
  }

  const seat = document.createElement("p");
  seat.className = "shared-seat-label";
  seat.textContent = `${area.name} · Table ${mensa.table}`;
  const content = document.createElement("div");
  content.className = "shared-mensa-view";
  content.append(map, seat);
  addDetail(container, "Mensa seat", content, "shared-mensa-detail");
}

function renderSharedDetails(data, container = elements.sharedContent) {
  container.replaceChildren();
  renderTimetable(data.events, container);
  renderCampusLocation(data.location, container);
  renderMensaSeat(data.mensa, container);
}

function showSharedData(token, savedDetail = null) {
  try {
    const data = decodeShareData(token);
    const existingDetail = savedDetail || savedDetails.find(detail => detail.token === token);
    renderSharedDetails(data);
    elements.sharedStatus.textContent = data.name
      ? `Shared by ${data.name}.`
      : "This information was shared with you.";
    elements.sharedName.value = existingDetail?.name || data.name;
    elements.saveSharedPanel.hidden = Boolean(existingDetail);
    elements.saveSharedStatus.textContent = "";
    elements.sharedContent.hidden = false;
    elements.createSection.hidden = true;
    elements.sharedSection.hidden = false;
  } catch (error) {
    elements.saveCodeStatus.textContent = error.message;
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

  elements.shareCode.value = encodeShareData({ ...data, name: rememberedNames.sender });
  elements.shareSummary.textContent = hasShareableData
    ? `Ready to share ${eventCount} timetable event${eventCount === 1 ? "" : "s"}${hasLocation ? ", your campus location" : ""}${hasMensaSeat ? ", and your mensa seat" : ""}.`
    : "Nothing is saved to share yet. You can still create a code, and update it after saving your details.";
}

function renderSavedDetails() {
  elements.savedSharesList.replaceChildren();
  elements.savedSharesEmpty.hidden = savedDetails.length > 0;

  for (const detail of savedDetails) {
    const item = document.createElement("li");
    item.className = "saved-share-item";

    const entry = document.createElement("details");
    entry.className = "saved-share-entry";

    const summary = document.createElement("summary");
    summary.className = "saved-share-summary";
    summary.textContent = detail.name;

    const preview = document.createElement("div");
    preview.className = "shared-content saved-share-preview";
    entry.append(summary, preview);
    entry.addEventListener("toggle", () => {
      if (!entry.open || preview.childElementCount) return;
      try {
        renderSharedDetails(decodeShareData(detail.token), preview);
      } catch {
        preview.textContent = "These saved details are invalid or unavailable.";
      }
    });

    const actions = document.createElement("div");
    actions.className = "saved-share-actions";

    const deleteButton = document.createElement("button");
    deleteButton.className = "button button-danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${detail.name}`);
    deleteButton.addEventListener("click", () => deleteSavedDetail(detail.id));

    actions.append(deleteButton);
    item.append(entry, actions);
    elements.savedSharesList.append(item);
  }
}

function deleteSavedDetail(id) {
  const updatedDetails = savedDetails.filter(detail => detail.id !== id);
  if (!saveSharedDetails(updatedDetails)) {
    elements.savedSharesStatus.textContent = "Could not delete the saved details in this browser.";
    return;
  }

  savedDetails = updatedDetails;
  elements.savedSharesStatus.textContent = "Saved details deleted.";
  renderSavedDetails();
}

function saveSharedData(token, name, statusElement) {
  let data;
  try {
    data = decodeShareData(token);
  } catch (error) {
    statusElement.textContent = error.message;
    return false;
  }

  const savedName = name.trim() || data.name || "Shared timetable";
  const existingCode = savedDetails.find(detail => detail.token === token);
  if (existingCode) {
    statusElement.textContent = `Already saved as ${existingCode.name}.`;
    return false;
  }

  const existingIndex = savedDetails.findIndex(detail =>
    detail.name.localeCompare(savedName, undefined, { sensitivity: "accent" }) === 0
  );
  const existingDetail = existingIndex >= 0 ? savedDetails[existingIndex] : null;
  if (existingDetail && !confirm(`"${existingDetail.name}" is already saved. Overwrite those details?`)) {
    statusElement.textContent = "Existing saved details were kept.";
    return false;
  }

  const detail = existingDetail
    ? { ...existingDetail, token }
    : {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
        name: savedName,
        token,
      };
  const updatedDetails = existingDetail
    ? savedDetails.map((saved, index) => index === existingIndex ? detail : saved)
    : [detail, ...savedDetails];
  if (!saveSharedDetails(updatedDetails)) {
    statusElement.textContent = "Could not update saved details in this browser.";
    return false;
  }

  savedDetails = updatedDetails;
  statusElement.textContent = existingDetail
    ? `Updated saved details for ${existingDetail.name}.`
    : `Saved as ${savedName}.`;
  elements.savedSharesStatus.textContent = "";
  renderSavedDetails();
  return savedName;
}

function saveCurrentSharedDetails() {
  const token = elements.sharedCode.value.replace(/\s+/g, "")
    || new URLSearchParams(location.hash.slice(1)).get("share");
  if (!token) {
    elements.saveSharedStatus.textContent = "Could not find the share code to save.";
    return;
  }

  const savedName = saveSharedData(token, elements.sharedName.value, elements.saveSharedStatus);
  if (savedName) {
    rememberRecipientName(savedName, elements.saveSharedStatus);
    elements.saveSharedPanel.hidden = true;
    elements.sharedStatus.textContent = "Shared details saved.";
  }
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

function savePastedShareCode() {
  elements.saveCodeStatus.textContent = "";
  const token = elements.sharedCode.value.replace(/\s+/g, "");
  if (!token) {
    elements.saveCodeStatus.textContent = "Paste a share code first.";
    elements.sharedCode.focus();
    return;
  }
  const savedName = saveSharedData(token, elements.recipientName.value, elements.saveCodeStatus);
  if (savedName) elements.recipientName.value = "";
}

function deleteAllSavedDetails() {
  if (!savedDetails.length) {
    elements.savedSharesStatus.textContent = "There are no saved details to delete.";
    return;
  }
  if (!confirm("Delete all saved shared details from this browser? This cannot be undone.")) return;
  if (!saveSharedDetails([])) {
    elements.savedSharesStatus.textContent = "Could not delete saved details in this browser.";
    return;
  }

  savedDetails = [];
  elements.savedSharesStatus.textContent = "All saved shared details deleted.";
  renderSavedDetails();
}

function showShareForm() {
  elements.sharedSection.hidden = true;
  elements.createSection.hidden = false;
}

const shareToken = new URLSearchParams(location.hash.slice(1)).get("share");
if (shareToken) showSharedData(shareToken);

elements.senderName.value = rememberedNames.sender;
updateShareCode();
renderSavedDetails();
elements.senderName.addEventListener("input", () => {
  rememberedNames.sender = elements.senderName.value.slice(0, 60);
  if (!saveShareNames(rememberedNames)) {
    elements.nameStorageStatus.textContent = "Could not remember names in this browser.";
  } else {
    elements.nameStorageStatus.textContent = "";
  }
  updateShareCode();
});
elements.copyButton.addEventListener("click", copyShareCode);
elements.saveSharedButton.addEventListener("click", saveCurrentSharedDetails);
elements.saveCodeButton.addEventListener("click", savePastedShareCode);
elements.deleteAllSharesButton.addEventListener("click", deleteAllSavedDetails);
elements.backButton.addEventListener("click", showShareForm);
