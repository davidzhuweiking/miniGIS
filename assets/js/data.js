const DATA_SOURCES = {
  countries: {
    id: 'countries',
    name: '行政区划边界',
    description: '全球国家边界数据',
    icon: 'fa-globe-americas',
    iconBg: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    url: 'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson',
    format: 'geojson',
    style: {
      color: '#8b5cf6',
      weight: 2,
      fillOpacity: 0.1,
      fillColor: '#8b5cf6'
    },
    loaded: false,
    layer: null
  },
  rivers: {
    id: 'rivers',
    name: '水系分布',
    description: '全球主要河流湖泊',
    icon: 'fa-water',
    iconBg: 'linear-gradient(135deg, #06b6d4, #10b981)',
    url: 'https://raw.githubusercontent.com/datasets/world-rivers/master/data/rivers.geojson',
    format: 'geojson',
    style: {
      color: '#06b6d4',
      weight: 2,
      fillOpacity: 0.3
    },
    loaded: false,
    layer: null
  },
  cities: {
    id: 'cities',
    name: '世界城市',
    description: '全球主要城市点位',
    icon: 'fa-city',
    iconBg: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    url: 'https://raw.githubusercontent.com/datasets/world-cities/master/data/world-cities.csv',
    format: 'csv',
    markerStyle: {
      radius: 6,
      fillColor: '#f59e0b',
      color: '#fff',
      weight: 2,
      fillOpacity: 0.8
    },
    loaded: false,
    layer: null
  },
  earthquakes: {
    id: 'earthquakes',
    name: '地震数据',
    description: '近期地震事件',
    icon: 'fa-bolt',
    iconBg: 'linear-gradient(135deg, #ef4444, #f59e0b)',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson',
    format: 'geojson',
    markerStyle: {
      radius: 8,
      fillColor: '#ef4444',
      color: '#fff',
      weight: 2,
      fillOpacity: 0.7
    },
    loaded: false,
    layer: null
  }
};

const BASE_LAYERS = {
  osm: {
    name: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  },
  gaode: {
    name: '高德地图',
    url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
    subdomains: [1, 2, 3, 4],
    attribution: '&copy; 高德地图'
  },
  gaode_satellite: {
    name: '高德卫星',
    url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
    subdomains: [1, 2, 3, 4],
    attribution: '&copy; 高德地图'
  },
  tianditu: {
    name: '天地图',
    url: 'https://t{s}.tianditu.gov.cn/DataServer?T=vec_c&X={x}&Y={y}&L={z}&tk=your_token_here',
    subdomains: [1, 2, 3, 4, 5, 6, 7],
    attribution: '&copy; 天地图'
  },
  tencent: {
    name: '腾讯地图',
    url: 'https://p2.map.qq.com/tile?x={x}&y={y}&z={z}&style=1',
    attribution: '&copy; 腾讯地图'
  },
  google: {
    name: 'Google Maps',
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: '&copy; Google'
  },
  satellite: {
    name: '卫星影像',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri'
  },
  terrain: {
    name: '地形图',
    url: 'https://tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap'
  },
  dark: {
    name: '暗色地图',
    url: 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
  }
};

const TOOLS = {
  MEASURE_DISTANCE: 'measure-distance',
  MEASURE_AREA: 'measure-area',
  ADD_MARKER: 'add-marker',
  DRAW_POLYGON: 'draw-polygon'
};
