import { isCampusLocation } from "./campus-location.js";

const CAMPUS_LOCATION_KEY = "weekly-planner-map-location-v1";

/** Read the saved campus coordinates or null when unavailable or invalid. */
export function loadCampusLocation() {
  try {
    const location = JSON.parse(localStorage.getItem(CAMPUS_LOCATION_KEY));
    return isCampusLocation(location) ? location : null;
  } catch {
    return null;
  }
}
