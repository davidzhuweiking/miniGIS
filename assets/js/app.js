const app = {
  loadedLayers: new Set(),
  activeTool: null,
  isLoading: false
};

async function init() {
  window.addEventListener('DOMContentLoaded', async () => {
    GISMap.init();
    setupEventListeners();
    updateScale();
    
    await initDatabase();
    await loadMarkersFromDatabase();
    
    showToast('地图加载完成');
  });
}

function setupEventListeners() {
  document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => handleToolClick(btn.dataset.tool));
  });

  document.querySelectorAll('.layer-toggle').forEach(toggle => {
    toggle.addEventListener('click', () => handleLayerToggle(toggle));
  });

  document.querySelectorAll('.opacity-slider').forEach(slider => {
    slider.addEventListener('input', (e) => handleOpacityChange(e));
  });

  document.getElementById('panel-toggle')?.addEventListener('click', toggleLayerPanel);
  document.getElementById('data-toggle')?.addEventListener('click', toggleDataPanel);
  document.getElementById('fullscreen-toggle')?.addEventListener('click', toggleFullscreen);
  
  document.getElementById('basemap-select')?.addEventListener('change', (e) => {
    GISMap.loadBaseLayer(e.target.value);
  });
}

function handleToolClick(tool) {
  document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
    btn.classList.remove('active');
  });

  if (app.activeTool === tool) {
    app.activeTool = null;
    MeasureTools.stop();
    return;
  }

  app.activeTool = tool;
  const btn = document.querySelector(`.tool-btn[data-tool="${tool}"]`);
  if (btn) btn.classList.add('active');

  switch (tool) {
    case 'measure-distance':
      MeasureTools.startDistance();
      showToast('点击地图添加测量点');
      break;
    case 'measure-area':
      MeasureTools.startArea();
      showToast('点击地图添加测量点（至少3点）');
      break;
    case 'add-marker':
      MeasureTools.addMarker();
      showToast('点击地图添加标注');
      break;
    case 'download':
      MeasureTools.downloadVisibleData();
      break;
    case 'clear':
      MeasureTools.clearMarkers();
      break;
  }
}

function handleLayerToggle(toggle) {
  const layerId = toggle.dataset.layer;
  const isVisible = LayerManager.toggleVisibility(layerId);
  toggle.classList.toggle('active', isVisible);
}

function handleOpacityChange(e) {
  const layerId = e.target.dataset.layer;
  const opacity = parseFloat(e.target.value);
  LayerManager.setOpacity(layerId, opacity);
}

async function loadDataSource(sourceId) {
  const source = DATA_SOURCES[sourceId];
  if (!source) return;

  if (app.loadedLayers.has(sourceId)) {
    LayerManager.toggleVisibility(sourceId);
    return;
  }

  showLoading(true, `正在加载 ${source.name}...`);

  try {
    if (source.format === 'geojson') {
      const response = await fetch(source.url);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      
      const style = source.markerStyle || source.style;
      LayerManager.addGeoJSON(sourceId, data, style);
      
    } else if (source.format === 'csv') {
      const response = await fetch(source.url);
      if (!response.ok) throw new Error('Network response was not ok');
      const csvText = await response.text();
      
      LayerManager.addCSVPoints(sourceId, csvText, source.markerStyle);
    }

    app.loadedLayers.add(sourceId);
    updateLayerPanel(sourceId, true);
    
    const card = document.querySelector(`.data-source-card[data-source="${sourceId}"]`);
    if (card) card.classList.add('loaded');
    
    showToast(`${source.name} 加载完成`);
    
  } catch (error) {
    console.error('Error loading data:', error);
    showToast(`加载 ${source.name} 失败`);
  } finally {
    showLoading(false);
  }
}

function updateLayerPanel(sourceId, loaded = false) {
  const toggle = document.querySelector(`.layer-toggle[data-layer="${sourceId}"]`);
  if (toggle && loaded) {
    toggle.classList.add('active');
  }
}

function toggleLayerPanel() {
  const panel = document.getElementById('layer-panel');
  panel.classList.toggle('open');
}

function toggleDataPanel() {
  const panel = document.getElementById('data-panel');
  panel.classList.toggle('open');
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

function showLoading(show, text = '加载中...') {
  app.isLoading = show;
  const overlay = document.getElementById('loading-overlay');
  const textEl = document.getElementById('loading-text');
  
  if (overlay) {
    overlay.classList.toggle('active', show);
  }
  if (textEl) {
    textEl.textContent = text;
  }
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function openModal(title, content) {
  const overlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const closeBtn = document.getElementById('modal-close');

  if (!overlay) return;

  modalTitle.textContent = title;
  modalBody.innerHTML = content;
  overlay.classList.add('open');

  const closeModal = () => {
    overlay.classList.remove('open');
    MeasureTools.stop();
  };

  closeBtn.onclick = closeModal;
  overlay.onclick = (e) => {
    if (e.target === overlay) closeModal();
  };
}

function updateScale() {
  const scaleEl = document.getElementById('scale-display');
  if (scaleEl) {
    const zoom = GISMap.getZoom();
    const center = GISMap.getCenter();
    if (center) {
      const scale = Math.round(156543.03392 * Math.cos(center.lat * Math.PI / 180) / Math.pow(2, zoom));
      scaleEl.textContent = `1:${scale}`;
    }
  }
}

window.GISApp = {
  init,
  loadDataSource,
  showToast,
  updateScale
};

init();
