//Check if browser supports geolocation
// Set options for high accuracy a 5 sec timeout and no caching
// Use watchPosition to track the users location continuously emit the latitude and longitude via a socket with "send-location" log any errors to the console
//Initialize a map centered at coordintes (0,0) with zoom level of 15 using leaflet add openstreetmap titiles to te map
//create an empoty object markers
// when receiving location data via the socket extract iflatitiude and longitude and centere the mao on the new coordinates
// if a marker for the id exists update its position otherwise creae a new marker at the given coordinates ad add it to the map when a user disconnects remove their marker from the marker from the map delete it from markers
const socket = io();

// Initialize map immediately
const map = L.map("map").setView([0, 0], 16);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "LifeLine"
}).addTo(map);

const markers = {};

// Handle location updates
socket.on("receive-location", (data) => {
    const { id, latitude, longitude } = data;
    // Only set view if the update is from the current user
    if (id === socket.id) {
        // We handle our own marker locally for zero latency, so do nothing here
        return;
    }
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

socket.on("user-disconnected", (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
})

// Watch user position and emit it
if (navigator.geolocation) {
    navigator.geolocation.watchPosition((position) => {
        const { latitude, longitude } = position.coords;
        map.setView([latitude, longitude], 16);

        // Handle local marker immediately
        if (markers["me"]) {
            markers["me"].setLatLng([latitude, longitude]);
        } else {
            markers["me"] = L.marker([latitude, longitude]).addTo(map);
        }

        socket.emit("send-location", { latitude, longitude });
    }, (error) => {
        console.log("Geolocation error:", error);
    }, {
        enableHighAccuracy: true,
        maximumAge: 0,//no caching
        timeout: 5000,
    });
} else {
    console.log("Geolocation is not supported");
}

