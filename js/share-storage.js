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
