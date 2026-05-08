const layers = {};

function addGeoJSONLayer(id, data, options = {}) {
  const defaultStyle = {
    color: '#3b82f6',
    weight: 2,
    opacity: 1,
    fillColor: '#3b82f6',
    fillOpacity: 0.2
  };

  const style = { ...defaultStyle, ...options.style };

  const layer = L.geoJSON(data, {
    style: style,
    onEachFeature: (feature, layer) => {
      if (feature.properties) {
        let popupContent = '<div style="font-family: Noto Sans SC, sans-serif; min-width: 150px;">';
        for (const [key, value] of Object.entries(feature.properties)) {
          popupContent += `<p style="margin: 4px 0; font-size: 12px;"><strong>${key}:</strong> ${value}</p>`;
        }
        popupContent += '</div>';
        layer.bindPopup(popupContent, {
          className: 'custom-popup'
        });
      }
    },
    pointToLayer: (feature, latlng) => {
      return L.circleMarker(latlng, {
        radius: options.radius || 8,
        fillColor: options.fillColor || '#3b82f6',
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.7
      });
    }
  });

  layers[id] = {
    type: 'geojson',
    instance: layer,
    visible: true,
    opacity: 1,
    data: data
  };

  layer.addTo(GISMap.getMap());
  return layer;
}

function addCSVPoints(id, csvData, options = {}) {
  const markers = [];
  const lines = csvData.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  const latIdx = headers.findIndex(h => 
    h.toLowerCase() === 'lat' || h.toLowerCase() === 'latitude'
  );
  const lngIdx = headers.findIndex(h => 
    h.toLowerCase() === 'lng' || h.toLowerCase() === 'lon' || h.toLowerCase() === 'longitude'
  );
  const nameIdx = headers.findIndex(h => 
    h.toLowerCase() === 'name' || h.toLowerCase() === 'city'
  );

  if (latIdx === -1 || lngIdx === -1) {
    console.warn('CSV must have lat and lng columns');
    return null;
  }

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    if (values.length > Math.max(latIdx, lngIdx)) {
      const lat = parseFloat(values[latIdx]);
      const lng = parseFloat(values[lngIdx]);
      const name = nameIdx !== -1 ? values[nameIdx] : `Point ${i}`;

      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const marker = L.circleMarker([lat, lng], {
          radius: options.radius || 6,
          fillColor: options.fillColor || '#f59e0b',
          color: '#fff',
          weight: 2,
          fillOpacity: 0.8
        });

        marker.bindPopup(`
          <div style="font-family: Noto Sans SC, sans-serif;">
            <strong style="font-size: 14px;">${name}</strong>
            <p style="margin: 4px 0 0 0; font-size: 11px; color: #666;">
              ${lat.toFixed(4)}, ${lng.toFixed(4)}
            </p>
          </div>
        `);

        markers.push(marker);
      }
    }
  }

  const group = L.layerGroup(markers);
  
  layers[id] = {
    type: 'markers',
    instance: group,
    visible: true,
    opacity: 1,
    count: markers.length
  };

  group.addTo(GISMap.getMap());
  return group;
}

function removeLayer(id) {
  if (layers[id]) {
    GISMap.getMap().removeLayer(layers[id].instance);
    delete layers[id];
  }
}

function toggleLayerVisibility(id) {
  const map = GISMap.getMap();
  if (layers[id]) {
    const layer = layers[id];
    layer.visible = !layer.visible;
    
    if (layer.visible) {
      layer.instance.addTo(map);
    } else {
      map.removeLayer(layer.instance);
    }
    
    return layer.visible;
  }
  return false;
}

function setLayerOpacity(id, opacity) {
  if (layers[id]) {
    layers[id].opacity = opacity;
    
    if (layers[id].type === 'geojson') {
      layers[id].instance.setStyle({
        fillOpacity: opacity * 0.2,
        opacity: opacity
      });
    }
  }
}

function getLayers() {
  return layers;
}

function getLayer(id) {
  return layers[id];
}

function clearAllLayers() {
  for (const id in layers) {
    removeLayer(id);
  }
}

window.LayerManager = {
  addGeoJSON: addGeoJSONLayer,
  addCSVPoints,
  remove: removeLayer,
  toggleVisibility: toggleLayerVisibility,
  setOpacity: setLayerOpacity,
  getLayers,
  getLayer,
  clearAll: clearAllLayers
};
