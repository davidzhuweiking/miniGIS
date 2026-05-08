# H5 GIS 数据可视化系统 - 规格说明

## 1. 项目概述

基于 HTML5 的轻量级地理信息系统，支持加载免费在线地理数据源，提供地图浏览、数据下载、图层管理和空间查询功能。

## 2. 技术栈

- **地图引擎**: Leaflet.js 1.9.4
- **图标库**: Font Awesome 6.5.1
- **样式**: 原生 CSS3 + CSS 变量
- **字体**: Google Fonts (JetBrains Mono, Noto Sans SC)

## 3. 功能列表

### 3.1 地图浏览
- 底图切换（OSM、卫星影像、地形图、暗色地图）
- 缩放、平移操作
- 比例尺显示
- 全屏切换

### 3.2 免费数据源
| 数据类型 | 数据源 | 格式 |
|---------|--------|------|
| 行政区划 | Natural Earth | GeoJSON |
| 水系 | World Rivers | GeoJSON |
| 城市 | World Cities | CSV |
| 地震 | USGS | GeoJSON |

### 3.3 图层管理
- 图层列表展示
- 显示/隐藏切换
- 透明度调节

### 3.4 测量工具
- 距离测量
- 面积测量
- 点位标注

### 3.5 数据导出
- GeoJSON 格式下载
- 当前可见图层导出

## 4. UI 设计

- **主题**: 深色科技风格
- **主色**: #3b82f6 (蓝), #06b6d4 (青)
- **布局**: 左侧工具栏 + 右侧抽屉面板 + 底部状态栏

## 5. 文件结构

```
/workspace/
├── index.html          # 主入口
├── assets/
│   ├── css/style.css  # 样式文件
│   └── js/
│       ├── data.js    # 数据源配置
│       ├── map.js     # 地图模块
│       ├── layers.js  # 图层管理
│       ├── tools.js   # 工具函数
│       └── app.js     # 主应用
└── .trae/documents/    # 文档
```

## 6. 浏览器兼容

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
