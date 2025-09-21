// Simple, working map implementation
let map = null;
let userMarker = null;
let isMapReady = false;

function initSimpleMap() {
  console.log('Starting simple map...');
  
  const mapStatus = document.getElementById('mapStatus');
  const mapElement = document.getElementById('map');
  
  if (!mapElement) {
    console.error('Map element not found');
    return;
  }
  
  mapStatus.textContent = 'Checking Leaflet...';
  
  // Check Leaflet
  if (typeof L === 'undefined') {
    mapStatus.textContent = 'ERROR: Leaflet not loaded';
    mapStatus.style.color = 'red';
    return;
  }
  
  mapStatus.textContent = 'Creating map...';
  
  try {
    // Clear container
    mapElement.innerHTML = '';
    
    // Create map
    map = L.map('map').setView([28.6139, 77.2090], 13);
    
    mapStatus.textContent = 'Adding tiles...';
    
    // Add tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map);
    
    mapStatus.textContent = 'Map ready! Getting your location...';
    mapStatus.style.color = 'green';
    
    isMapReady = true;
    
    // Add test marker
    L.marker([28.6139, 77.2090])
      .addTo(map)
      .bindPopup('Delhi, India - Test Location')
      .openPopup();
    
    // Get user location
    setTimeout(() => {
      getMyLocation();
    }, 2000);
    
  } catch (error) {
    console.error('Map error:', error);
    mapStatus.textContent = 'ERROR: ' + error.message;
    mapStatus.style.color = 'red';
  }
}

function getMyLocation() {
  const mapStatus = document.getElementById('mapStatus');
  
  if (!navigator.geolocation) {
    mapStatus.textContent = 'Geolocation not supported';
    return;
  }
  
  mapStatus.textContent = 'Finding your location...';
  mapStatus.style.color = 'blue';
  
  navigator.geolocation.getCurrentPosition(
    function(position) {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      
      console.log('Location found:', lat, lng);
      
      // Move to user location
      map.setView([lat, lng], 16);
      
      // Add user marker
      if (userMarker) {
        map.removeLayer(userMarker);
      }
      
      userMarker = L.marker([lat, lng])
        .addTo(map)
        .bindPopup(`
          <b>You are here!</b><br>
          Lat: ${lat.toFixed(6)}<br>
          Lng: ${lng.toFixed(6)}
        `)
        .openPopup();
      
      mapStatus.textContent = `Found you! Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
      mapStatus.style.color = 'green';
      
      // Start tracking
      watchLocation();
    },
    function(error) {
      console.error('Location error:', error);
      mapStatus.textContent = 'Location error: ' + error.message;
      mapStatus.style.color = 'red';
    },
    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
}

function watchLocation() {
  navigator.geolocation.watchPosition(
    function(position) {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      
      if (userMarker) {
        userMarker.setLatLng([lat, lng]);
        userMarker.setPopupContent(`
          <b>Updated location!</b><br>
          Lat: ${lat.toFixed(6)}<br>
          Lng: ${lng.toFixed(6)}<br>
          Time: ${new Date().toLocaleTimeString()}
        `);
        
        // Center map on new position
        map.panTo([lat, lng]);
      }
    },
    function(error) {
      console.error('Watch error:', error);
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 30000
    }
  );
}

// Auto-start when page loads
document.addEventListener('DOMContentLoaded', function() {
  setTimeout(initSimpleMap, 1000);
});