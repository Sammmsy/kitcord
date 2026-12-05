import { loadCampusLocation, loadEvents, loadMensaTable } from "./storage.js";
import { DAYS, SLOTS } from "./timetable.js";
import { AREAS } from "./mensa-config.js";
import { decodeShareData, encodeShareData } from "./share-data.js";

const createSection = document.querySelector("#create-share");
const sharedSection = document.querySelector("#shared-details");
const linkField = document.querySelector("#share-link");
const copyButton = document.querySelector("#copy-share-link");
const copyStatus = document.querySelector("#copy-status");
const linkSummary = document.querySelector("#share-summary");
const sharedStatus = document.querySelector("#shared-status");
const sharedContent = document.querySelector("#shared-content");
const shareToken = new URLSearchParams(location.hash.slice(1)).get("share");

function addDetail(parent, title, content) {
  const section = document.createElement("section");
  section.className = "share-detail";
  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading, content);
  parent.append(section);
}

function makeList(items, emptyMessage) {
  const list = document.createElement("ul");
  if (items.length) {
    for (const item of items) {
      const row = document.createElement("li");
      row.textContent = item;
      list.append(row);
    }
  } else {
    const row = document.createElement("li");
    row.textContent = emptyMessage;
    list.append(row);
  }
  return list;
}

function renderSharedDetails(data) {
  sharedContent.replaceChildren();

  const eventsByDay = DAYS.map(day => {
    const items = SLOTS.flatMap(slot => {
      const event = data.events[`${day}|${slot.id}`];
      return event ? [`${slot.start}–${slot.end} · ${event.title}`] : [];
    });
    return [day, items];
  });
  for (const [day, items] of eventsByDay) {
    addDetail(sharedContent, day, makeList(items, "No events"));
  }

  if (data.location) {
    const [latitude, longitude] = data.location;
    const location = document.createElement("p");
    location.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)} `;
    const mapLink = document.createElement("a");
    mapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.textContent = "Open in map";
    location.append(mapLink);
    addDetail(sharedContent, "Campus location", location);
  } else {
    addDetail(sharedContent, "Campus location", makeList([], "No location shared"));
  }

  if (data.mensa) {
    const area = AREAS.find(item => item.id === data.mensa.area);
    const seat = document.createElement("p");
    seat.textContent = `${area.name} · Table ${data.mensa.table}`;
    addDetail(sharedContent, "Mensa seat", seat);
  } else {
    addDetail(sharedContent, "Mensa seat", makeList([], "No seat shared"));
  }
}

if (shareToken) {
  createSection.hidden = true;
  sharedSection.hidden = false;
  try {
    renderSharedDetails(decodeShareData(shareToken));
  } catch (error) {
    sharedStatus.textContent = error.message;
    sharedContent.hidden = true;
  }
} else {
  const data = {
    events: loadEvents(),
    location: loadCampusLocation(),
    mensa: loadMensaTable(),
  };
  const eventCount = Object.keys(data.events).length;
  const locationCount = Number(Boolean(data.location));
  const mensaCount = Number(Boolean(data.mensa));
  const itemCount = eventCount + locationCount + mensaCount;
  const token = encodeShareData(data);
  const url = new URL(location.href);
  url.hash = `share=${token}`;
  linkField.value = url.href;
  linkSummary.textContent = itemCount
    ? `Ready to share ${eventCount} timetable event${eventCount === 1 ? "" : "s"}${locationCount ? ", your campus location" : ""}${mensaCount ? ", and your mensa seat" : ""}.`
    : "Nothing is saved to share yet. You can still share this link, and update it after saving your details.";

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(linkField.value);
      copyStatus.textContent = "Share link copied.";
    } catch (error) {
      console.error("Could not copy share link", error);
      linkField.focus();
      linkField.select();
      copyStatus.textContent = "Could not access the clipboard. Select and copy the link above.";
    }
  });
}
