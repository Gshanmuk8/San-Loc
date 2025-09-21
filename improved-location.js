// Improved Location Accuracy Script for San#Loc
// Add this to your home.html file to replace the existing getUserLocation function

function getUserLocationImproved() {
  console.log('🎯 Getting high-accuracy location...');
  
  if (!map || !isMapInitialized) {
    updateMapStatus('Map not ready. Initializing...', 'warning');
    initMap();
    setTimeout(getUserLocationImproved, 1000);
    return;
  }
  
  if (!navigator.geolocation) {
    showAlert('Geolocation is not supported by your browser.', 'error');
    return;
  }
  
  updateMapStatus('📡 Getting precise GPS location...', 'loading');
  
  // High accuracy options
  const highAccuracyOptions = {
    enableHighAccuracy: true,
    timeout: 25000,        // Give more time for GPS
    maximumAge: 0          // Always get fresh reading
  };
  
  // Try to get location multiple times for better accuracy
  let attempts = 0;
  let bestPosition = null;
  
  function tryGetLocation() {
    attempts++;
    console.log(`📍 Location attempt ${attempts}/3`);
    
    navigator.geolocation.getCurrentPosition(
      function(position) {
        const accuracy = position.coords.accuracy;
        console.log(`✅ Attempt ${attempts}: ±${Math.round(accuracy)}m accuracy`);
        
        // Keep the most accurate reading
        if (!bestPosition || accuracy < bestPosition.coords.accuracy) {
          bestPosition = position;
          console.log(`🎯 New best accuracy: ±${Math.round(accuracy)}m`);
        }
        
        // If we have good accuracy or tried 3 times, use best result
        if (accuracy < 100 || attempts >= 3) {
          displayUserLocationImproved(bestPosition);
        } else {
          // Try again for better accuracy
          setTimeout(tryGetLocation, 1000);
        }
      },
      function(error) {
        console.error(`❌ Attempt ${attempts} failed:`, error.message);
        
        if (bestPosition) {
          // Use best position we got
          displayUserLocationImproved(bestPosition);
        } else if (attempts >= 3) {
          // All attempts failed
          handleLocationError(error);
        } else {
          // Try again
          setTimeout(tryGetLocation, 1000);
        }
      },
      highAccuracyOptions
    );
  }
  
  // Start first attempt
  tryGetLocation();
}

function displayUserLocationImproved(position) {
  const lat = position.coords.latitude;
  const lng = position.coords.longitude;
  const accuracy = position.coords.accuracy;
  
  console.log(`🎯 Final location: ${lat.toFixed(6)}, ${lng.toFixed(6)} (±${Math.round(accuracy)}m)`);
  
  // Zoom based on accuracy
  let zoomLevel = 16;
  if (accuracy < 50) zoomLevel = 18;
  else if (accuracy < 200) zoomLevel = 17;
  else if (accuracy > 1000) zoomLevel = 15;
  
  map.setView([lat, lng], zoomLevel);
  
  // Remove old markers
  if (userMarker) map.removeLayer(userMarker);
  if (window.accuracyCircle) map.removeLayer(window.accuracyCircle);
  
  // Add marker
  userMarker = L.marker([lat, lng])
    .addTo(map)
    .bindPopup(`
      <div style="text-align: center; font-family: Arial; min-width: 180px;">
        <div style="font-size: 16px; font-weight: bold; color: #2563eb; margin-bottom: 6px;">
          📍 You are here!
        </div>
        <div style="font-size: 11px; color: #666; margin-bottom: 6px;">
          ${lat.toFixed(6)}, ${lng.toFixed(6)}
        </div>
        <div style="font-size: 10px; color: ${accuracy < 100 ? '#059669' : accuracy < 500 ? '#d97706' : '#dc2626'};">
          📡 ±${Math.round(accuracy)}m ${accuracy < 100 ? '(Excellent)' : accuracy < 500 ? '(Good)' : '(Fair)'}
        </div>
      </div>
    `)
    .openPopup();
  
  // Add accuracy circle
  window.accuracyCircle = L.circle([lat, lng], {
    radius: accuracy,
    color: accuracy < 100 ? '#059669' : '#d97706',
    fillColor: accuracy < 100 ? '#10b981' : '#f59e0b',
    fillOpacity: 0.1,
    weight: 2
  }).addTo(map);
  
  const accuracyText = accuracy < 100 ? 'Excellent' : accuracy < 500 ? 'Good' : 'Fair';
  updateMapStatus(`✅ Location: ±${Math.round(accuracy)}m (${accuracyText})`, 'success');
  
  // Show tip for poor accuracy
  if (accuracy > 500) {
    setTimeout(() => {
      showAlert(`⚠️ Location accuracy is ±${Math.round(accuracy)}m. For better accuracy:
        • Move closer to a window
        • Enable WiFi (helps positioning)
        • Make sure GPS is enabled`, 'warning');
    }, 2000);
  }
}

function handleLocationError(error) {
  let message = '';
  switch(error.code) {
    case 1: message = 'Location access denied'; break;
    case 2: message = 'Location unavailable'; break;
    case 3: message = 'Location timeout'; break;
    default: message = 'Location error';
  }
  updateMapStatus(`❌ ${message}`, 'error');
}

// Make it globally available
window.getUserLocationImproved = getUserLocationImproved;