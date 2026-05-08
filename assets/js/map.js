let map = null;
let currentBaseLayer = null;
const baseLayerInstances = {};

function initMap() {
  map = L.map('map', {
    center: [35.8617, 104.1954],
    zoom: 4,
    minZoom: 2,
    maxZoom: 18,
    zoomControl: true,
    attributionControl: true
  });

  map.zoomControl.setPosition('bottomright');

  loadBaseLayer('osm');
  
  map.on('mousemove', updateCoordinates);
  map.on('zoomend', updateScale);
  map.on('moveend', updateScale);

  return map;
}

function loadBaseLayer(name) {
  if (currentBaseLayer) {
    map.removeLayer(currentBaseLayer);
  }

  const layerConfig = BASE_LAYERS[name];
  if (!layerConfig) return;

  const tileOptions = {
    attribution: layerConfig.attribution,
    maxZoom: 19
  };

  if (layerConfig.subdomains) {
    tileOptions.subdomains = layerConfig.subdomains;
  }

  currentBaseLayer = L.tileLayer(layerConfig.url, tileOptions);

  currentBaseLayer.addTo(map);
  currentBaseLayerInstances = currentBaseLayer;
}

function getMap() {
  return map;
}

function updateCoordinates(e) {
  const coordsEl = document.getElementById('coords-display');
  if (coordsEl) {
    const lat = e.latlng.lat.toFixed(6);
    const lng = e.latlng.lng.toFixed(6);
    coordsEl.textContent = `${lat}, ${lng}`;
  }
}

function updateScale() {
  const scaleEl = document.getElementById('scale-display');
  if (scaleEl && map) {
    const zoom = map.getZoom();
    const scale = Math.round(156543.03392 * Math.cos(map.getCenter().lat * Math.PI / 180) / Math.pow(2, zoom));
    scaleEl.textContent = `1:${scale}`;
  }
}

function flyTo(lat, lng, zoom = 10) {
  if (map) {
    map.flyTo([lat, lng], zoom, {
      duration: 1.5
    });
  }
}

function fitBounds(geojson) {
  if (map && geojson) {
    const layer = L.geoJSON(geojson);
    map.fitBounds(layer.getBounds(), {
      padding: [50, 50]
    });
  }
}

function getBounds() {
  return map ? map.getBounds() : null;
}

function getCenter() {
  return map ? map.getCenter() : null;
}

function getZoom() {
  return map ? map.getZoom() : 4;
}

window.GISMap = {
  init: initMap,
  getMap,
  loadBaseLayer,
  flyTo,
  fitBounds,
  getBounds,
  getCenter,
  getZoom
};
