var mapConfig = {
  project: 'EPSG:4326',
  center: [111.402217839, 24.380270418],
  zoom: 12,
  maxZoom: 18,
  token: 'b00ba06e311381e8ddfd7245d281d97e',
  group: {
    vec: {
      vec: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=vec_c&x={x}&y={y}&l={z}&tk=',
      cva: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=cva_c&x={x}&y={y}&l={z}&tk=',
    },
    img: {
      img: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=img_c&x={x}&y={y}&l={z}&tk=',
      cia: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=cia_c&x={x}&y={y}&l={z}&tk=',
    },
    ter: {
      ter: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=ter_c&x={x}&y={y}&l={z}&tk=',
      cta: 'https://t{0-7}.tianditu.gov.cn/DataServer?T=cta_c&x={x}&y={y}&l={z}&tk=',
    },
    dark: {
      arcgis: 'https://map.geoq.cn/arcgis/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}',
    },
  },
  wmsService: 'http://120.79.56.64:8026/geoserver/cite/wms',
  wmsXjLayer: 'countyboundary',
  wmsSjLayer: 'cityboundary_mask',
}
