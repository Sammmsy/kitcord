window.leafletReady.then((L) => {

    const bounds = [[48.95, 8.30], [49.07, 8.50]];
    const savedLocationKey = 'weekly-planner-map-location-v1';
    const saveButton = document.querySelector('#save-location');
    const goButton = document.querySelector('#go-to-location');
    const clearButton = document.querySelector('#clear-location');
    const status = document.querySelector('#location-status');

    function isWithinBounds(location) {
        return Array.isArray(location)
            && location.length === 2
            && location.every(Number.isFinite)
            && location[0] >= bounds[0][0]
            && location[0] <= bounds[1][0]
            && location[1] >= bounds[0][1]
            && location[1] <= bounds[1][1];
    }

    function loadSavedLocation() {
        try {
            const location = JSON.parse(localStorage.getItem(savedLocationKey));
            if (location === null) return null;
            if (!isWithinBounds(location)) {
                localStorage.removeItem(savedLocationKey);
                return null;
            }
            return location;
        } catch (error) {
            console.error('Could not load saved map location', error);
            return null;
        }
    }

    let savedLocation = loadSavedLocation();
    const map = L.map('map', {
        center: savedLocation || [49.0096, 8.4132],
        zoom: 16,
        minZoom: 13,
        maxBounds: bounds
    });

    let savedMarker;

    function updateSavedLocation(location) {
        savedLocation = location;
        goButton.disabled = !location;
        clearButton.disabled = !location;

        if (savedMarker) {
            map.removeLayer(savedMarker);
            savedMarker = null;
        }

        if (location) {
            savedMarker = L.marker(location)
                .addTo(map)
                .bindPopup('Saved location');
            status.textContent = `Saved location: ${location[0].toFixed(5)}, ${location[1].toFixed(5)}`;
        } else {
            status.textContent = 'No location saved.';
        }
    }

    updateSavedLocation(savedLocation);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
        maxZoom: 19
    }).addTo(map);

    function saveLocation(location) {
        if (!isWithinBounds(location)) {
            status.textContent = 'Your current location is outside the campus map bounds and cannot be saved.';
            return false;
        }

        try {
            localStorage.setItem(savedLocationKey, JSON.stringify(location));
            updateSavedLocation(location);
            map.setView(location, Math.max(map.getZoom(), 17));
            return true;
        } catch (error) {
            console.error('Could not save map location', error);
            status.textContent = 'Could not save the location in this browser.';
            return false;
        }
    }

    saveButton.addEventListener('click', () => {
        if (!navigator.geolocation) {
            status.textContent = 'Location is not available in this browser.';
            return;
        }

        saveButton.disabled = true;
        status.textContent = 'Getting your current location…';
        navigator.geolocation.getCurrentPosition(
            position => {
                saveLocation([position.coords.latitude, position.coords.longitude]);
                saveButton.disabled = false;
            },
            error => {
                console.error('Could not get current location', error);
                const messages = {
                    1: 'Location permission was denied. Allow location access and try again.',
                    2: 'Your current location could not be determined. Try again.',
                    3: 'Getting your location timed out. Try again.'
                };
                status.textContent = messages[error.code] || 'Could not get your current location.';
                saveButton.disabled = false;
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });

    goButton.addEventListener('click', () => {
        if (savedLocation && isWithinBounds(savedLocation)) {
            map.setView(savedLocation);
        }
    });

    clearButton.addEventListener('click', () => {
        try {
            localStorage.removeItem(savedLocationKey);
            updateSavedLocation(null);
        } catch (error) {
            console.error('Could not clear saved map location', error);
            status.textContent = 'Could not clear the saved location.';
        }
    });

    L.control.locate({
        position: 'topleft',
        flyTo: true,
        showPopup: true,
        strings: {
            title: 'Show my location'
        },
        locateOptions: {
            enableHighAccuracy: true
        }
    }).addTo(map);

}).catch(error => {
    console.error(error);
});
