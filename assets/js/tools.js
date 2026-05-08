let measureLayer = null;
let measurePoints = [];
let measureLine = null;
let measureArea = null;
let currentTool = null;
let userMarkers = [];
let db = null;

async function initDatabase() {
  if (db) return;
  
  try {
    db = await initSqlJs({ locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}` });
    
    db.run(`
      CREATE TABLE IF NOT EXISTS markers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        note TEXT DEFAULT '',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('SQLite database initialized');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    showToast('数据库初始化失败，将使用 localStorage');
  }
}

async function saveMarkersToDatabase() {
  if (!db) {
    saveMarkersToStorageFallback();
    return;
  }

  try {
    db.run('BEGIN TRANSACTION');
    db.run('DELETE FROM markers');
    
    userMarkers.forEach(marker => {
      const latlng = marker.getLatLng();
      db.run('INSERT INTO markers (lat, lng, note) VALUES (?, ?, ?)', 
        [latlng.lat, latlng.lng, marker._note || '']);
    });
    
    db.run('COMMIT');
    console.log('Markers saved to database');
  } catch (error) {
    console.error('Failed to save markers:', error);
    db.run('ROLLBACK');
    saveMarkersToStorageFallback();
  }
}

async function loadMarkersFromDatabase() {
  if (!db) {
    loadMarkersFromStorageFallback();
    return;
  }

  try {
    const result = db.exec('SELECT id, lat, lng, note FROM markers');
    if (result.length > 0 && result[0].values.length > 0) {
      result[0].values.forEach(row => {
        const [id, lat, lng, note] = row;
        const marker = L.circleMarker([lat, lng], {
          radius: 10,
          fillColor: '#e94560',
          color: '#fff',
          weight: 3,
          fillOpacity: 1,
          draggable: true
        }).addTo(GISMap.getMap());

        marker._id = id;
        marker._note = note || '';
        userMarkers.push(marker);

        setupMarkerEvents(marker);
      });
      showToast(`已恢复 ${result[0].values.length} 个标注点`);
    }
  } catch (error) {
    console.error('Failed to load markers:', error);
    loadMarkersFromStorageFallback();
  }
}

function setupMarkerEvents(marker) {
  const pos = marker.getLatLng();
  const popupContent = updatePopupContent(pos, marker._note);
  const popup = L.popup({
    minWidth: 220,
    closeButton: true
  }).setContent(popupContent);
  
  marker.bindPopup(popup);

  marker.on('dragend', function(e) {
    const pos = e.target.getLatLng();
    marker.setPopupContent(updatePopupContent(pos, marker._note));
    marker.openPopup();
    saveMarkersToDatabase();
    
    setTimeout(function() {
      bindPopupButtons(marker);
    }, 50);
  });

  marker.on('click', function() {
    const pos = marker.getLatLng();
    marker.setPopupContent(updatePopupContent(pos, marker._note));
    marker.openPopup();
    
    setTimeout(function() {
      bindPopupButtons(marker);
    }, 50);
  });
}

function saveMarkersToStorageFallback() {
  const markersData = userMarkers.map(marker => {
    const latlng = marker.getLatLng();
    return {
      lat: latlng.lat,
      lng: latlng.lng,
      note: marker._note || ''
    };
  });
  localStorage.setItem('gis_user_markers', JSON.stringify(markersData));
}

function loadMarkersFromStorageFallback() {
  const stored = localStorage.getItem('gis_user_markers');
  if (!stored) return;
  
  try {
    const markersData = JSON.parse(stored);
    markersData.forEach(data => {
      const marker = L.circleMarker([data.lat, data.lng], {
        radius: 10,
        fillColor: '#e94560',
        color: '#fff',
        weight: 3,
        fillOpacity: 1,
        draggable: true
      }).addTo(GISMap.getMap());

      marker._note = data.note || '';
      userMarkers.push(marker);
      setupMarkerEvents(marker);
    });
    if (markersData.length > 0) {
      showToast(`已从 localStorage 恢复 ${markersData.length} 个标注点`);
    }
  } catch (e) {
    console.error('Failed to load markers from localStorage:', e);
  }
}

function updatePopupContent(pos, note) {
  return `
    <div style="font-family: Noto Sans SC, sans-serif; min-width: 200px;">
      <strong style="color: #e94560;">标注点</strong>
      <p style="margin: 8px 0 4px; font-size: 12px; color: #666;">
        纬度: ${pos.lat.toFixed(6)}<br>
        经度: ${pos.lng.toFixed(6)}
      </p>
      <div style="margin: 8px 0;">
        <label style="font-size: 12px; color: #666; display: block; margin-bottom: 4px;">说明</label>
        <input type="text" class="marker-note-input" value="${note || ''}" 
               placeholder="输入标注说明..."
               style="width: 100%; padding: 6px; border: 1px solid #ddd; border-radius: 4px; 
                      font-size: 12px; box-sizing: border-box;">
      </div>
      <p style="margin: 4px 0 8px; font-size: 11px; color: #999;">拖动标记可调整位置</p>
      <div style="display: flex; gap: 6px;">
        <button class="marker-save-btn" style="flex: 1; background: #06b6d4; color: white; border: none; padding: 4px 8px;
               border-radius: 4px; cursor: pointer; font-size: 11px;">
          保存
        </button>
        <button class="marker-delete-btn" style="flex: 1; background: #e94560; color: white; border: none; padding: 4px 8px;
               border-radius: 4px; cursor: pointer; font-size: 11px;">
          删除标注
        </button>
      </div>
    </div>
  `;
}

function startMeasureDistance() {
  stopMeasure();
  currentTool = 'distance';
  measureLayer = L.layerGroup().addTo(GISMap.getMap());
  measurePoints = [];
  
  GISMap.getMap().on('click', addMeasurePoint);
  GISMap.getMap().getContainer().style.cursor = 'crosshair';
}

function startMeasureArea() {
  stopMeasure();
  currentTool = 'area';
  measureLayer = L.layerGroup().addTo(GISMap.getMap());
  measurePoints = [];
  
  GISMap.getMap().on('click', addMeasurePoint);
  GISMap.getMap().getContainer().style.cursor = 'crosshair';
}

function addMeasurePoint(e) {
  const point = e.latlng;
  measurePoints.push(point);

  L.circleMarker(point, {
    radius: 6,
    fillColor: '#06b6d4',
    color: '#fff',
    weight: 2,
    fillOpacity: 1
  }).addTo(measureLayer);

  if (measurePoints.length > 1) {
    if (measureLine) {
      measureLayer.removeLayer(measureLine);
    }
    
    const latlngs = measurePoints;
    measureLine = L.polyline(latlngs, {
      color: '#06b6d4',
      weight: 3,
      dashArray: '5, 10'
    }).addTo(measureLayer);

    if (currentTool === 'distance') {
      showDistanceResult();
    }
  }

  if (measurePoints.length >= 3 && currentTool === 'area') {
    if (measureArea) {
      measureLayer.removeLayer(measureArea);
    }
    
    const latlngs = [...measurePoints, measurePoints[0]];
    measureArea = L.polygon(latlngs, {
      color: '#10b981',
      weight: 3,
      fillColor: '#10b981',
      fillOpacity: 0.2
    }).addTo(measureLayer);

    showAreaResult();
  }

  if (measurePoints.length >= 3) {
    const lastPoint = measurePoints[measurePoints.length - 1];
    L.circleMarker(lastPoint, {
      radius: 4,
      fillColor: '#10b981',
      color: '#fff',
      weight: 1
    }).addTo(measureLayer);
  }
}

function showDistanceResult() {
  let totalDistance = 0;
  for (let i = 0; i < measurePoints.length - 1; i++) {
    totalDistance += measurePoints[i].distanceTo(measurePoints[i + 1]);
  }

  const distanceKm = (totalDistance / 1000).toFixed(2);
  const distanceM = Math.round(totalDistance);

  let resultText = '';
  if (totalDistance >= 1000) {
    resultText = `${distanceKm} 公里`;
  } else {
    resultText = `${distanceM} 米`;
  }

  openModal('距离测量结果', `
    <div class="measurement-result">
      <div class="measurement-value">${distanceKm}</div>
      <div class="measurement-unit">公里</div>
    </div>
    <p style="color: #94a3b8; font-size: 13px; text-align: center;">
      共 ${measurePoints.length} 个测量点
    </p>
  `);
}

function showAreaResult() {
  let totalArea = 0;
  const points = measurePoints.map(p => [p.lat, p.lng]);
  
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    totalArea += points[i][1] * points[j][0];
    totalArea -= points[j][1] * points[i][0];
  }
  totalArea = Math.abs(totalArea) / 2;

  const areaKm2 = (totalArea * 111.32 * 111.32 * Math.cos(measurePoints[0].lat * Math.PI / 180) / 1000000).toFixed(4);
  const areaHa = (parseFloat(areaKm2) * 100).toFixed(2);

  openModal('面积测量结果', `
    <div class="measurement-result">
      <div class="measurement-value">${areaKm2}</div>
      <div class="measurement-unit">平方公里</div>
    </div>
    <div style="text-align: center; margin-top: 12px;">
      <p style="color: #94a3b8; font-size: 13px;">
        约等于 <span style="color: #06b6d4; font-weight: 600;">${areaHa}</span> 公顷
      </p>
    </div>
  `);
}

function stopMeasure() {
  if (measureLayer) {
    GISMap.getMap().removeLayer(measureLayer);
    measureLayer = null;
  }
  measurePoints = [];
  measureLine = null;
  measureArea = null;
  currentTool = null;
  
  GISMap.getMap().off('click', addMeasurePoint);
  GISMap.getMap().getContainer().style.cursor = '';
}

function addMarker() {
  GISMap.getMap().on('click', function placeMarker(e) {
    const { lat, lng } = e.latlng;

    const marker = L.circleMarker([lat, lng], {
      radius: 10,
      fillColor: '#e94560',
      color: '#fff',
      weight: 3,
      fillOpacity: 1,
      draggable: true
    }).addTo(GISMap.getMap());

    marker._note = '';
    userMarkers.push(marker);
    saveMarkersToDatabase();

    const popupContent = updatePopupContent({ lat, lng }, '');
    const popup = L.popup({
      minWidth: 220,
      closeButton: true
    }).setContent(popupContent);
    
    marker.bindPopup(popup);
    marker.openPopup();

    setTimeout(function() {
      bindPopupButtons(marker);
    }, 50);

    marker.on('dragend', function(e) {
      const pos = e.target.getLatLng();
      marker.setPopupContent(updatePopupContent(pos, marker._note));
      marker.openPopup();
      saveMarkersToDatabase();
      
      setTimeout(function() {
        bindPopupButtons(marker);
      }, 50);
    });

    marker.on('click', function() {
      marker.openPopup();
      setTimeout(function() {
        bindPopupButtons(marker);
      }, 50);
    });

    GISMap.getMap().off('click', placeMarker);
    showToast('已添加标注点（自动保存到数据库）');
  });

  GISMap.getMap().getContainer().style.cursor = 'crosshair';
}

function bindPopupButtons(marker) {
  const popup = marker.getPopup();
  if (!popup) return;
  
  const popupElement = popup.getElement();
  if (!popupElement) return;

  const saveBtn = popupElement.querySelector('.marker-save-btn');
  if (saveBtn) {
    saveBtn.onclick = function() {
      const input = popupElement.querySelector('.marker-note-input');
      if (input) {
        marker._note = input.value;
        saveMarkersToDatabase();
        showToast('标注已保存到数据库');
      }
    };
  }

  const deleteBtn = popupElement.querySelector('.marker-delete-btn');
  if (deleteBtn) {
    deleteBtn.onclick = function() {
      const idx = userMarkers.indexOf(marker);
      if (idx > -1) userMarkers.splice(idx, 1);
      marker.remove();
      saveMarkersToDatabase();
      showToast('已删除标注');
    };
  }
}

function downloadGeoJSON(layerId) {
  const layer = LayerManager.getLayer(layerId);
  if (layer && layer.data) {
    const geojson = JSON.stringify(layer.data, null, 2);
    const blob = new Blob([geojson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${layerId}_data.geojson`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已下载 ${layerId}.geojson`);
  }
}

function downloadVisibleData() {
  const allLayers = LayerManager.getLayers();
  const features = [];
  
  for (const [id, layer] of Object.entries(allLayers)) {
    if (layer.visible && layer.data) {
      if (layer.data.features) {
        features.push(...layer.data.features);
      }
    }
  }

  if (features.length === 0) {
    showToast('没有可见数据可下载');
    return;
  }

  const geojson = {
    type: 'FeatureCollection',
    features: features
  };

  const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gis_export_${Date.now()}.geojson`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`已导出 ${features.length} 个要素`);
}

function clearMarkers() {
  userMarkers.forEach(marker => marker.remove());
  userMarkers = [];
  
  if (db) {
    try {
      db.run('DELETE FROM markers');
      console.log('All markers deleted from database');
    } catch (error) {
      console.error('Failed to delete markers:', error);
    }
  } else {
    localStorage.removeItem('gis_user_markers');
  }
  
  GISMap.getMap().eachLayer(layer => {
    if (layer instanceof L.CircleMarker) {
      GISMap.getMap().removeLayer(layer);
    }
  });
  showToast('已清除所有标注');
}

window.MeasureTools = {
  startDistance: startMeasureDistance,
  startArea: startMeasureArea,
  stop: stopMeasure,
  addMarker,
  downloadGeoJSON,
  downloadVisibleData,
  clearMarkers
};
