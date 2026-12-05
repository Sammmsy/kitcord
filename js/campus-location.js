const CAMPUS_BOUNDS = [[48.95, 8.30], [49.07, 8.50]];

export function isCampusLocation(location) {
  return Array.isArray(location)
    && location.length === 2
    && location.every(Number.isFinite)
    && location[0] >= CAMPUS_BOUNDS[0][0]
    && location[0] <= CAMPUS_BOUNDS[1][0]
    && location[1] >= CAMPUS_BOUNDS[0][1]
    && location[1] <= CAMPUS_BOUNDS[1][1];
}
