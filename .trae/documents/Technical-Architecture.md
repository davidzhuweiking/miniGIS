# H5 GIS 数据可视化系统 - 技术架构文档

## 1. 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   地图视图   │  │  工具栏组件  │  │    图层面板组件      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   状态栏    │  │  数据下载   │  │    空间查询工具      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                       核心库层                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Leaflet.js │  │   Turf.js   │  │     Proj4js         │  │
│  │  地图渲染   │  │  空间分析   │  │     坐标转换        │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
├─────────────────────────────────────────────────────────────┤
│                       数据源层                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │    OSM     │  │ Natural     │  │    商业卫星影像     │  │
│  │   瓦片服务  │  │   Earth     │  │    (可选)           │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 2. 技术栈

| 类别 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 核心框架 | 原生 HTML5 + CSS3 | - | 单文件应用 |
| 地图库 | Leaflet.js | 1.9.x | 轻量级地图引擎 |
| 空间分析 | Turf.js | 6.5.x | JavaScript空间分析库 |
| 坐标转换 | Proj4js | 2.9.x | 坐标投影转换 |
| 图标 | Font Awesome | 6.x | 工具栏图标 |

## 3. 目录结构

```
/workspace/
├── index.html          # 主入口
├── SPEC.md            # 规格说明
├── assets/
│   ├── css/
│   │   └── style.css  # 全局样式
│   └── js/
│       ├── app.js     # 主应用逻辑
│       ├── map.js     # 地图初始化
│       ├── layers.js  # 图层管理
│       ├── tools.js   # 工具函数
│       └── data.js    # 数据源配置
└── .trae/
    └── documents/
        ├── PRD.md
        └── Technical-Architecture.md
```

## 4. 模块设计

### 4.1 map.js - 地图模块
```javascript
// 主要功能
- initMap(): 初始化Leaflet地图
- setBaseLayer(name): 切换底图
- addOverlay(data, name): 添加叠加图层
- getBounds(): 获取当前视野范围
- fitBounds(geojson): 定位到要素范围
```

### 4.2 layers.js - 图层管理
```javascript
// 主要功能
- LayerManager: 图层管理器类
- addLayer(id, data, options): 添加图层
- removeLayer(id): 删除图层
- setOpacity(id, opacity): 设置透明度
- toggleVisibility(id): 切换可见性
- reorderLayers(order): 重排图层
```

### 4.3 tools.js - 工具函数
```javascript
// 主要功能
- measureDistance(): 距离测量
- measureArea(): 面积测量
- addMarker(): 添加标注
- downloadGeoJSON(): 下载GeoJSON
- exportShapefile(): 导出Shapefile
- coordConvert(lng, lat, from, to): 坐标转换
```

### 4.4 data.js - 数据源配置
```javascript
// 数据源定义
const DATA_SOURCES = {
  countries: { url: '...', format: 'geojson' },
  roads: { url: '...', format: 'kml' },
  rivers: { url: '...', format: 'geojson' }
}
```

## 5. 外部数据源API

| 数据源 | URL | 类型 | 协议 |
|--------|-----|------|------|
| OSM瓦片 | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | 瓦片 | TMS |
| Natural Earth | `https://raw.githubusercontent.com/` | GeoJSON | HTTP |
| OSM道路 | `https://overpass-api.de/api/interpreter` | OSM JSON | API |

## 6. 浏览器兼容

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 7. 性能优化策略

1. **懒加载图层**: 仅在视野范围内加载数据
2. **瓦片缓存**: 使用 localStorage 缓存常用瓦片
3. **简化渲染**: 缩放级别低时使用简化几何
4. **虚拟列表**: 大数据集使用虚拟滚动
