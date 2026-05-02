!(function (root, base) {
  var scriptDir = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : undefined;
  scriptDir = scriptDir ? scriptDir.substr(0, scriptDir.lastIndexOf('/') + 1) : '';
  var scripts = [];
  if (typeof ol == 'undefined') {
    scripts.push('base/ol/ol.js');
    base.loadCss(['base/ol/ol.css'], scriptDir);
  }
  if (typeof mapConfig == 'undefined') {
    scripts.push('base/config.js');
  }
  base.loadScripts(scripts, scriptDir);
  var mapBase = {
    //自定义配置
    config: {},
    //正在加载的模块
    loading: {},
    //同步添加模块
    addModule: function (mods) {
      if (typeof mods == 'string' && !/[.,]/.test(mods)) mods = [mods];
      if (Array.isArray(mods)) {
        var modsUrl = [];
        for (var i = 0; i < mods.length; i++) {
          if (!HMap.Module.hasOwnProperty(mods[i])) modsUrl.push('modules/' + mods[i] + '.js');
        }
        if (modsUrl.length > 0) base.loadScripts(modsUrl, scriptDir);
        if (mods.length > 1) {
          var _mods = {};
          mods.forEach((mod) => {
            _mods[mod] = HMap.Module[mod];
          });
          return _mods;
        }
        return HMap.Module[mods[0]];
      }
    },
    //异步添加模块
    addModule_async: async function (mods) {
      if (typeof mods == 'string' && !/[.,]/.test(mods)) mods = [mods];
      if (Array.isArray(mods)) {
        var modsUrl = [];
        for (var i = 0; i < mods.length; i++) {
          if (!HMap.Module.hasOwnProperty(mods[i])) {
            HMap.Module[mods[i]] = false; //表示已有加载但未加载完成
            modsUrl.push(`modules/${mods[i]}.js`);
          }
        }
        var key = mods.join('');
        if (modsUrl.length > 0) {
          mapBase.loading[key] = base.loadScripts_async(modsUrl, scriptDir);
          await mapBase.loading[key];
          delete mapBase.loading[key];
        } else if (mapBase.loading.hasOwnProperty[key]) {
          await mapBase.loading[key];
        }
        if (mods.length > 1) {
          var _mods = {};
          mods.forEach((mod) => {
            _mods[mod] = HMap.Module[mod];
          });
          return _mods;
        }
        return HMap.Module[mods[0]];
      }
    },
    //图层是否已加载
    isLoaded: function (name) {
      if (this.userLayer.hasOwnProperty(name) || this.baseLayer.hasOwnProperty(name)) {
        console.log(`已加载名称为"${name}"的图层`);
        return true;
      }
      return false;
    },
    //格式化坐标GeoJson-coordinates
    formatCoords: function (coords, type) {
      //Point
      function toPoint(str) {
        var ary = str.split(',');
        var x = parseFloat(ary[0]);
        var y = parseFloat(ary[1]);
        if (!isNaN(x) && !isNaN(y) && isFinite(x) && isFinite(y)) {
          return [x, y];
        }
        return null;
      }
      //MultiPoint、LineString
      function toMultiPoint(str) {
        var Coords = [];
        var ary = str.split(';');
        for (var i = 0; i < ary.length; i++) {
          var point = toPoint(ary[i]);
          if (point) Coords.push(point);
        }
        return Coords;
      }
      //MultiLineString、Polygon
      function toMultiLine(str) {
        var Coords = [];
        var ary = str.split('|');
        for (var i = 0; i < ary.length; i++) {
          var line = toMultiPoint(ary[i]);
          if (line) Coords.push(line);
        }
        return Coords;
      }
      //MultiPolygon
      function toMultiPolygon(str) {
        var Coords = [];
        var ary = str.split(' ');
        for (var i = 0; i < ary.length; i++) {
          var polygon = toMultiLine(ary[i]);
          if (polygon) Coords.push(polygon);
        }
        return Coords;
      }

      if (!coords || Array.isArray(coords)) return coords;
      if (typeof coords == 'string') {
        if (/[A-Za-z]{5,15}\s*\(.*\)/.test(coords)) {
          return new ol.format.WKT().readGeometry(coords)?.getCoordinates();
        } else if (/{.*}/.test(coords)) {
          var geoJson = JSON.parse(coords);
          return geoJson.geometry?.coordinates;
        } else {
          //坐标分隔符："逗号(,)、分号(;)、竖线(|)、空格( )"
          var geoCoords;
          switch (type) {
            case 'Point':
              geoCoords = toPoint(coords);
              break;
            case 'MultiPoint':
            case 'LineString':
              geoCoords = toMultiPoint(coords);
              break;
            case 'MultiLineString':
            case 'Polygon':
              geoCoords = toMultiLine(coords);
              break;
            case 'MultiPolygon':
              geoCoords = toMultiPolygon(coords);
              break;
          }
          return geoCoords;
        }
      } else if (typeof coords == 'object') {
        if (coords.type == 'Feature') return coords.geometry?.coordinates;
      }
    },
    //格式化要素样式
    formatStyle: function (opts = {}) {
      function rebuild(o) {
        if (o instanceof ol.style.Style) return;
        for (var k in o) {
          if (Object.prototype.toString.call(o[k]) === '[object Object]') {
            rebuild(o[k]);
            switch (k) {
              case 'fill':
              case 'backgroundFill':
                {
                  o[k] = new ol.style.Fill(base.extend(fill_def, o[k]));
                }
                break;
              case 'stroke':
              case 'backgroundStroke':
                {
                  o[k] = new ol.style.Stroke(base.extend(stroke_def, o[k]));
                }
                break;
              case 'icon':
                {
                  o['image'] = new ol.style.Icon(base.extend({ anchor: [0.5, 1] }, o[k]));
                }
                break;
              case 'circle':
                {
                  var ps = base.extend({ radius: 5 }, o[k]);
                  if (!ps.fill) ps.fill = o.fill instanceof ol.style.Fill ? o.fill : new ol.style.Fill(base.extend(fill_def, o.fill || {}));
                  if (!ps.stroke) ps.stroke = o.stroke instanceof ol.style.Stroke ? o.stroke : new ol.style.Stroke(base.extend(stroke_def, o.stroke || {}));
                  o['image'] = new ol.style.Circle(ps);
                }
                break;
              case 'text':
                {
                  o[k] = new ol.style.Text(o[k]);
                }
                break;
            }
          }
        }
      }
      var fill_def = { color: 'rgba(255,255,255,0.8)' },
        stroke_def = { color: '#3399CC', width: 1.25 };
      rebuild(opts);
      if (opts.icon) delete opts.icon;
      if (opts.circle) delete opts.circle;
      return opts;
    },

    //格式化图层源参数
    formatSource: function (opts = {}) {
      if (opts.tileGrid && !(opts.tileGrid instanceof ol.tilegrid.TileGrid)) {
        opts.tileGrid.projection = opts.projection || mapConfig.project;
        opts.tileGrid = new HMap.TileGrid(opts.tileGrid);
        if (opts.url) delete opts.url;
      }
      return opts;
    },
    //创建样式组
    buildStyles: function (obj) {
      if (Array.isArray(obj)) {
        var styles = [];
        obj.forEach((o) => {
          var _o = o instanceof ol.style.Style ? o : new HMap.Style(o);
          styles.push(_o);
        });
        return styles;
      }
      if (typeof obj == 'function') return obj;
      return obj instanceof ol.style.Style ? obj : new HMap.Style(obj);
    },
    //创建信息窗体
    buildInfoWindow: function (opts) {
      opts = opts || {};
      var that = this,
        title = opts.title || '',
        content = opts.content || '',
        size = opts.size || [150, 100],
        name = opts.elem || that.elem,
        popupID = 'hm-popup-' + name,
        container = document.getElementById(popupID);
      if (!container) {
        container = document.createElement('div');
        container.id = popupID;
        container.innerHTML = `<div class="popup-top"><span class="popup-title"></span><div class="popup-toolbar"></div></div>
                             <div class="popup-content"></div>`;
        document.body.appendChild(container);
        that.infoWindow[name] = new ol.Overlay({
          id: popupID,
          element: container,
          positioning: opts.site || 'center-right',
          autoPan: true,
          stopEvent: true,
        });
        that.addOverlay(that.infoWindow[name]);
      }

      container.className = `popup-container ${opts.site || 'center-right'}`;
      var toolbar = container.getElementsByClassName('popup-toolbar')[0];
      toolbar.innerHTML = '<i class="popup-closer" title="关闭"></i>';
      if (opts.toolbar) {
        for (var i = 0; i < opts.toolbar.length; i++) {
          var tool = opts.toolbar[i];
          var style = '';
          if (tool.src) style += `background-image: url(${tool.src});`;
          var toolItem = document.createElement('i');
          toolItem.className = `${tool.className || ''} mytool`;
          toolItem.title = tool.title || '';
          toolItem.style = style;
          toolItem.setAttribute('idx', i);
          toolbar.appendChild(toolItem);
        }
        Array.from(toolbar.getElementsByClassName('mytool')).forEach((item) => {
          item.addEventListener('click', (e) => {
            var idx = item.getAttribute('idx');
            if (opts.toolbar[idx]) opts.toolbar[idx].callback.call(item, e);
          });
        });
      }

      container.style.width = size[0] + 'px';
      container.style.height = size[1] + 'px';

      if (opts.offset) {
        that.infoWindow[name].setOffset(opts.offset);
      }

      if (opts.className) {
        if (!container.classList.contains(opts.className)) container.classList.add(opts.className);
      }

      that.infoWindow[name].setPosition(opts.position);

      container.getElementsByClassName('popup-title')[0].innerHTML = title;

      var contentDiv = container.getElementsByClassName('popup-content')[0];
      contentDiv.innerHTML = content;

      if (opts.elem) {
        var tag = document.getElementById(opts.elem);
        if (opts.value) {
          tag.children.forEach((child) => {
            var key = child.getAttribute('name');
            if (key) child.innerHTML = opts.value[key] ?? '';
          });
        }
        contentDiv.appendChild(tag);
      }

      var closeBtn = toolbar.getElementsByClassName('popup-closer')[0];
      closeBtn.addEventListener('click', () => {
        if (document.isFullScreen || document.mozIsFullScreen || document.webkitIsFullScreen) {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
          } else if (document.webkitCancelFullScreen) {
            document.webkitCancelFullScreen();
          }
        }
        that.infoWindow[name].setPosition(undefined);
        if (opts.close) opts.close();
        var iframe = contentDiv.getElementsByTagName('iframe');
        if (iframe.length > 0) contentDiv.innerHTML = '';
        closeBtn.blur();
        return false;
      });
    },
    //瓦片加载方式
    getTileLoadMode: function (key) {
      var mod = 'TileXYZ';
      if (key) {
        key = key.toLowerCase();
        switch (key) {
          case 'wms':
            mod = 'TileWMS';
            break;
          case 'arcgis':
            mod = 'TileArcGIS';
            break;
          default:
            break;
        }
      }
      return mod;
    },
    //坐标系扩展
    initProjection: function (proj) {
      if (proj) {
        switch (proj) {
          case 'GCJ-02':
            HMap.Proj.addGCJ02Projection();
            break;
          case 'BD-09':
            HMap.Proj.addBD09Projection();
            break;
          default:
            break;
        }
      }
    },
  };
  var hmap = {
    Tile: class extends ol.layer.Tile {
      constructor(opts) {
        super(opts);
        this.name = opts.name;
      }
      onLoadError(listener) {
        this.getSource().on('tileloaderror', listener);
      }
    },
    Feature: class extends ol.Feature {
      constructor(opts) {
        var _coords = mapBase.formatCoords(opts.coordinates, opts.type),
          geom = _coords ? new ol.geom[opts.type](_coords) : null;
        super({ geometry: geom });
        if (opts.style) this.setStyle(opts.style);
      }
      getType() {
        return this.getGeometry().getType();
      }
      getExtent() {
        return this.getGeometry().getExtent();
      }
      getCenter() {
        return ol.extent.getCenter(this.getExtent());
      }
      getCoordinates() {
        return this.getGeometry().getCoordinates();
      }
      setStyle(style) {
        super.setStyle(mapBase.buildStyles(style));
      }
      setCoordinates(coordinates) {
        var type = this.getGeometry().getType(),
          coords = mapBase.formatCoords(coordinates, type);
        if (coords) this.getGeometry().setCoordinates(coords);
      }
    },
  };

  root.HMap = {
    baseUrl: scriptDir,
    Instance: {},
    Module: {},
    Map: class extends ol.Map {
      constructor(elem, def = 'vec', opts = {}) {
        var ext = mapConfig.extent || [73, 3, 136, 54],
          center = mapConfig.center;
        if (mapConfig.project?.indexOf('3857') > 0) {
          ext = HMap.Proj.transformExtent(ext, mapConfig.project);
          center = HMap.Proj.transform(center, mapConfig.project);
        }
        super({
          view: new ol.View(
            Object.assign(
              {
                extent: ext,
                center: center,
                projection: mapConfig.project,
                maxZoom: mapConfig.maxZoom || 18,
                zoom: mapConfig.zoom,
                constrainResolution: true,
                smoothResolutionConstraint: false,
              },
              opts.view
            )
          ),
          controls: [],
          target: elem,
        });
        this.baseLayer = {};
        this.userLayer = {};
        this.control = {};
        this.infoWindow = {};
        this.elem = elem;
        if (def) this.addBaseLayer(def);
        HMap.Instance[elem] = this;
      }
      addBaseLayer(type, opts = {}) {
        if (mapBase.isLoaded.call(this, type)) return;
        if (type == 'dark') {
          HMap.BaseLayerSetup({ 'dark:arcgis:source': { projection: 'GCJ-02', maxZoom: 16 } });
        }
        var urls = base.getJsonValue(mapConfig.group, type),
          opts_g = mapBase.config.baseLayer?.[type] ?? {};
        if (urls) {
          var layers = [],
            lyrKey = [];
          base.extend(true, opts_g, opts);
          for (var k in urls) {
            lyrKey.push(k);
            var opts_l = opts_g[k] || {};
            if (urls[k].indexOf('maponline') > 0) {
              var resolutions = [];
              for (var i = 0; i <= 18; i++) resolutions[i] = Math.pow(2, 18 - i);
              opts_l.source = base.extend(opts_l.source, {
                projection: 'BD-09',
                tileGrid: { origin: [0, 0], resolutions: resolutions },
                tileUrlFunction: function (tileCoord) {
                  if (!tileCoord) return '';
                  var z = tileCoord[0];
                  var x = tileCoord[1];
                  var y = -tileCoord[2] - 1;
                  if (x < 0) x = 'M' + -x;
                  if (y < 0) y = 'M' + -y;
                  return base.stringFormat.call(urls[k], { x: x, y: y, z: z });
                },
              });
            }
            opts_l.source = base.extend(
              {
                url: urls[k].endsWith('tk=') ? urls[k] + mapConfig.token : urls[k],
              },
              opts_l.source
            );
            var loadMode = mapBase.getTileLoadMode(opts_l.tileLoadMode);
            var lyr = new HMap[loadMode](opts_l);
            //瓦片加载失败重载
            lyr.onLoadError(function (e) {
              if (opts_l.source.maxZoom && e.tile.tileCoord[0] > opts_l.source.maxZoom) return;
              if (!e.tile.errorTimes) e.tile.errorTimes = 0;
              if (e.tile.errorTimes < 5) {
                setTimeout(function () {
                  e.tile.errorTimes++;
                  e.tile.load();
                }, 100);
              } else e.tile.errorTimes = 0;
            });
            layers.push(lyr);
          }
          var gp = { layers: layers };
          if (opts_g) base.nonValueExtend(gp, opts_g, lyrKey);
          var group = new ol.layer.Group(gp);
          this.addLayer(group);
          this.baseLayer[type] = group;
        }
      }
      getLayerByName(name = 'default') {
        if (this.userLayer.hasOwnProperty(name)) return this.userLayer[name];
      }
      addLayer(layer = {}) {
        if (layer.name) {
          if (mapBase.isLoaded.call(this, layer.name)) return;
          else this.userLayer[layer.name] = layer;
        }
        super.addLayer(layer);
      }
      addVector(opts) {
        var layer = new HMap.Vector(opts);
        this.addLayer(layer);
        return layer;
      }
      addTileXYZ(opts) {
        var layer = new HMap.TileXYZ(opts);
        this.addLayer(layer);
        return layer;
      }
      addTileWMS(opts) {
        var layer = new HMap.TileWMS(opts);
        this.addLayer(layer);
        return layer;
      }
      addTileArcGIS(opts) {
        var layer = new HMap.TileArcGIS(opts);
        this.addLayer(layer);
        return layer;
      }
      addControl(control = {}) {
        if (control.type) {
          //同一控件同一地图实体只添加一个
          if (this.control.hasOwnProperty(control.type)) return;
          this.control[control.type] = control;
          if (control.css && !base.include(control.css)) {
            base.loadCss(control.css, scriptDir);
          }
          mapBase.addModule_async(control.type).then((mod) => {
            mod.render.call(this, control.options);
          });
        } else super.addControl(control);
      }
      addFeature(feat, layer = 'default') {
        if (feat) {
          if (typeof layer != 'object') {
            if (this.userLayer.hasOwnProperty(layer)) layer = this.userLayer[layer];
            else layer = this.addVector({ name: layer });
          }
          var source = layer.getSource();
          source.addFeature(feat);
        }
      }
      getFeatureById(id, layer) {
        if (id) {
          if (typeof layer == 'string' || typeof layer == 'number') return this.userLayer[layer]?.getSource().getFeatureById(id);
          else if (layer instanceof ol.layer.Vector) return layer.getSource().getFeatureById(id);
          else {
            for (var k in this.userLayer) {
              if (this.userLayer[k] instanceof ol.layer.Vector) {
                var feat = this.userLayer[k].getSource().getFeatureById(id);
                if (feat) return feat;
              }
            }
          }
        }
      }
      removeFeature(feat, layer) {
        if (feat instanceof ol.Feature) {
          if (typeof layer == 'string' || typeof layer == 'number') this.userLayer[layer]?.getSource().removeFeature(feat);
          else if (layer instanceof ol.layer.Vector) layer.getSource().removeFeature(feat);
          else {
            for (var k in this.userLayer) {
              var src = this.userLayer[k].getSource();
              if (src.hasFeature?.(feat)) src.removeFeature(feat);
              break;
            }
          }
        }
      }
      openInfoWindow(opts) {
        opts.position = opts.position || this.getView().getCenter();
        mapBase.buildInfoWindow.call(this, opts);
      }
      closeInfoWindow() {
        for (var key in this.infoWindow) {
          this.infoWindow[key].setPosition(undefined);
        }
      }
      panTo(loc, done) {
        var view = this.getView();
        var center = loc;
        if (loc instanceof hmap.Feature) center = loc.getCenter();
        else if (loc instanceof ol.Feature) center = ol.extent.getCenter(loc.getGeometry().getExtent());
        view.animate(
          {
            center: center,
            duration: 1500,
          },
          () => {
            done?.();
          }
        );
      }
      flyTo(loc, done, zoom) {
        var duration = 2000;
        var view = this.getView();
        var center = loc;
        if (loc instanceof hmap.Feature) center = loc.getCenter();
        else if (loc instanceof ol.Feature) center = ol.extent.getCenter(loc.getGeometry().getExtent());
        var curzoom = view.getZoom();
        var parts = 2;
        var called = false;
        function callback(complete) {
          --parts;
          if (called) {
            return;
          }
          if (parts === 0 || !complete) {
            called = true;
            if (done) done(complete);
          }
        }
        view.animate(
          {
            center: center,
            duration: duration,
          },
          callback
        );
        view.animate(
          {
            zoom: curzoom - 1,
            duration: duration / 2,
          },
          {
            zoom: zoom && zoom > curzoom ? zoom : curzoom,
            duration: duration / 2,
          },
          callback
        );
      }
      zoomTo(loc, done) {
        var ext = loc;
        if (Array.isArray(loc) && loc.length == 2) ext = loc.concat(loc);
        else if (loc instanceof hmap.Feature) ext = loc.getExtent();
        else if (loc instanceof ol.Feature) ext = loc.getGeometry().getExtent();
        var view = this.getView();
        view.fit(ext, {
          padding: [10, 10, 10, 10],
          duration: 1500,
          nearest: true,
          callback: () => {
            done?.();
          },
        });
      }
      zoomMap(source, done) {
        if (typeof source == 'string') source = this.userLayer[source]?.getSource();
        var ext = source?.getExtent();
        if (ext && ext[0] != Infinity) {
          var view = this.getView();
          view.fit(ext, {
            padding: [20, 20, 20, 20],
            duration: 1500,
            nearest: true,
            callback: () => {
              done?.();
            },
          });
        }
      }
      getZoom() {
        return this.getView().getZoom();
      }
      setCenterAndZoom(center, zoom) {
        var view = this.getView();
        if (center) view.setCenter(center);
        if (zoom) view.setZoom(zoom);
      }
    },
    MapType: class {
      type = 'MapType';
      css = ['css/mapType.css'];
      constructor(opts) {
        this.options = {};
        if (opts && typeof opts == 'object') {
          this.options = opts;
        }
      }
    },
    ToolBar: class {
      type = 'ToolBar';
      constructor(opts) {
        this.options = {};
        if (opts && typeof opts == 'object') {
          this.options = opts;
        }
      }
    },
    Vector: class extends ol.layer.Vector {
      constructor(opts = {}) {
        var params = {
          zIndex: opts.zIndex || 100,
          declutter: opts.declutter ?? true,
          source: opts.source instanceof ol.source.Vector ? opts.source : new ol.source.Vector(opts.source),
        };
        if (opts.style) params.style = mapBase.buildStyles(opts.style);
        base.nonValueExtend(params, opts);
        super(params);
        this.name = opts.name;
      }
      addFeature(feat) {
        this.getSource().addFeature(feat);
      }
      getFeatureById(id) {
        return this.getSource().getFeatureById(id);
      }
      clear() {
        this.getSource().clear();
      }
    },
    TileXYZ: class extends hmap.Tile {
      constructor(opts = {}) {
        mapBase.initProjection(opts.source?.projection);
        var params = {
          source: new ol.source.XYZ(
            base.extend(
              {
                crossOrigin: 'Anonymous',
                projection: mapConfig.project,
              },
              mapBase.formatSource(opts.source)
            )
          ),
        };
        base.nonValueExtend(params, opts);
        super(params);
      }
    },
    TileWMS: class extends hmap.Tile {
      /**
       *@typedef  {Object} opts.source.params
       *@property {string} [serverType='geoserver'] 服务类型，默认geoserver
       *@property {string} [cql_filter] geoserver过滤条件
       *@property {string} [env] 提供给geoserver sld的参数，键值对
       */
      constructor(opts = {}) {
        var ps = {},
          stype = opts.source?.serverType ?? 'geoserver';
        mapBase.initProjection(opts.source?.projection);
        var params = {
          zIndex: opts.zIndex || 10,
          source: new ol.source.TileWMS(
            base.extend(
              true,
              {
                crossOrigin: 'Anonymous',
                params: ps,
                serverType: stype,
                url: mapConfig.wmsService,
                transition: 0,
              },
              mapBase.formatSource(opts.source)
            )
          ),
        };
        base.nonValueExtend(params, opts);
        super(params);
      }
    },
    TileArcGIS: class extends hmap.Tile {
      constructor(opts = {}) {
        mapBase.initProjection(opts.source?.projection);
        var params = {
          source: new ol.source.TileArcGISRest(
            base.extend(
              {
                crossOrigin: 'Anonymous',
                projection: mapConfig.project,
              },
              mapBase.formatSource(opts.source)
            )
          ),
        };
        base.nonValueExtend(params, opts);
        super(params);
      }
    },
    Point: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'Point',
          coordinates: coords,
          style: style,
        });
      }
    },
    LineString: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'LineString',
          coordinates: coords,
          style: style,
        });
      }
    },
    Polygon: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'Polygon',
          coordinates: coords,
          style: style,
        });
      }
    },
    MultiPoint: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'MultiPoint',
          coordinates: coords,
          style: style,
        });
      }
    },
    MultiLineString: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'MultiLineString',
          coordinates: coords,
          style: style,
        });
      }
    },
    MultiPolygon: class extends hmap.Feature {
      constructor(coords, style) {
        super({
          type: 'MultiPolygon',
          coordinates: coords,
          style: style,
        });
      }
    },
    Style: class extends ol.style.Style {
      constructor(opts) {
        var param = mapBase.formatStyle(opts);
        super(param);
      }
    },
    TileGrid: class extends ol.tilegrid.TileGrid {
      constructor(opts) {
        if (!opts.hasOwnProperty('resolutions')) {
          opts.resolutions = [];
          opts.matrixIds = [];
          var projection = ol.proj.get(opts.projection || mapConfig.project),
            projectionExtent = projection.getExtent(),
            size = ol.extent.getWidth(projectionExtent) / 256,
            zoom = opts.maxZoom || mapConfig.maxZoom;
          for (var i = 0; i < zoom; i++) {
            opts.resolutions[i] = size / Math.pow(2, i);
            opts.matrixIds.push(i);
          }
        }
        //天地图、谷歌等瓦片原点为左上角[-180, 90]
        //百度瓦片原点为坐标原点[0, 0]
        super(Object.assign({ origin: [-180, 90] }, opts));
      }
    },
    BaseLayerSetup: function (opts) {
      if (!mapBase.config.baseLayer) mapBase.config.baseLayer = {};
      for (var k in opts) {
        var path = 'mapBase.config.baseLayer';
        var ks = k.split(':');
        for (var i = 0; i < ks.length; i++) {
          path += `.${ks[i]}`;
          if (!eval(path)) eval(path + '={}');
        }
        base.extend(eval(path), opts[k]);
      }
    },
    AddService: function (svs, cb) {
      if (svs && svs.length > 0) {
        mapBase.addModule_async(svs).then((mods) => {
          if (cb) cb(mods);
        });
      }
    },
    GetService: function (key) {
      if (HMap.Module[key]) return HMap.Module[key];
      else {
        return mapBase.addModule(key);
      }
    },
    Proj: {
      transform: function (coord, d = 'EPSG:3857', s = 'EPSG:4326') {
        return ol.proj.transform(coord, s, d);
      },
      transformExtent: function (ext, d = 'EPSG:3857', s = 'EPSG:4326') {
        return ol.proj.transformExtent(ext, s, d);
      },
      //自定义添加国测局坐标系
      addGCJ02Projection: function () {
        if (ol.proj.get('GCJ-02')) return 'GCJ-02';
        const ext = [-20037508.342789244, -20037508.342789244, 20037508.342789244, 20037508.342789244];
        const proj = new ol.proj.Projection({
          code: 'GCJ-02',
          extent: ext,
          units: 'm',
        });
        ol.proj.addProjection(proj);
        var mod = HMap.GetService('Projection');
        if (mod) {
          ol.proj.addCoordinateTransforms('EPSG:4326', proj, mod.ll2gmerc, mod.gmerc2ll);
          ol.proj.addCoordinateTransforms('EPSG:3857', proj, mod.smerc2gmerc, mod.gmerc2smerc);
          return proj;
        } else console.error('未添加Projection服务');
      },
      //自定义添加百度坐标系
      addBD09Projection: function () {
        if (ol.proj.get('BD-09')) return 'BD-09';
        const ext = [-20037508.342789244, -20037508.342789244, 20037508.342789244, 20037508.342789244];
        const proj = new ol.proj.Projection({
          code: 'BD-09',
          extent: ext,
          units: 'm',
        });
        ol.proj.addProjection(proj);
        var mod = HMap.GetService('Projection');
        if (mod) {
          ol.proj.addCoordinateTransforms('EPSG:4326', proj, mod.ll2bmerc, mod.bmerc2ll);
          ol.proj.addCoordinateTransforms('EPSG:3857', proj, mod.smerc2bmerc, mod.bmerc2smerc);
          return proj;
        } else console.error('未添加Projection服务');
      },
      addProjection: function (opts) {
        const proj = new ol.proj.Projection(opts);
        ol.proj.addProjection(proj);
      },
    },
    Format: {
      WKT: class extends ol.format.WKT {
        constructor() {
          super();
        }
      },
      KML: class extends ol.format.KML {
        constructor() {
          super();
        }
      },
      GeoJSON: class extends ol.format.GeoJSON {
        constructor() {
          super();
        }
      },
    },
    Action: {
      Drag: class extends ol.interaction.Translate {
        constructor(opts) {
          super(opts);
        }
      },
    },
  };
  root._hb = base;
})(this, {
  getJsonValue: function (o, k) {
    if (o && k) {
      for (var _k in o) {
        if (_k.toLowerCase() == k.toLowerCase()) return o[_k];
      }
    }
    return null;
  },
  extend: function () {
    var len = arguments.length,
      deep = typeof arguments[0] == 'boolean' ? arguments[0] : false,
      idx = deep ? 1 : 0,
      target = arguments[idx] || {};
    if (typeof target != 'object' && typeof target != 'function') target = {};
    for (var i = idx + 1; i < len; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          if (deep && typeof source[key] == 'object' && (typeof target[key] == 'object' || typeof target[key] == 'function')) this.extend(target[key], source[key]);
          else target[key] = source[key];
        }
      }
    }
    return target;
  },
  nonValueExtend: function (d, s, i) {
    if (d || s) {
      (d = d || {}), (i = i || []);
      for (var k in s) {
        if (i.includes(k)) continue;
        if (!d[k]) d[k] = s[k];
      }
    }
    return d;
  },
  loadScripts: function (urls, path) {
    function getHttpRequest() {
      if (window.XMLHttpRequest) return new XMLHttpRequest();
      else if (window.ActiveXObject) return new ActiveXObject('MsXml2.XmlHttp');
    }
    function includeJsText(source) {
      if (source != null) {
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.text = source;
        document.getElementsByTagName('script')[0].parentNode.appendChild(script);
      }
    }
    urls.forEach((url) => {
      if (/.js/.test(url)) {
        var src = (path || '') + url;
        var oXmlHttp = getHttpRequest();
        oXmlHttp.open('GET', src, false);
        oXmlHttp.send(null);
        includeJsText(oXmlHttp.responseText);
      }
    });
  },
  loadScripts_async: function (urls, path) {
    function LoadScript(url) {
      return new Promise(function (resolve) {
        var script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = (path || '') + url;
        script.onreadystatechange = resolve;
        script.onload = resolve;
        document.getElementsByTagName('script')[0].parentNode.appendChild(script);
      });
    }
    if (Array.isArray(urls)) {
      var loadingJs = [];
      urls.forEach((url) => {
        if (/.js/.test(url)) loadingJs.push(LoadScript(url));
      });
      return Promise.all(loadingJs);
    }
  },
  loadCss: function (urls, path) {
    urls.forEach(function (src, i) {
      let link = document.createElement('link');
      link.type = 'text/css';
      link.rel = 'stylesheet';
      link.href = (path || '') + src;
      document.head.appendChild(link);
    });
  },
  include: function (name) {
    var js = /js$/i.test(name);
    var es = document.getElementsByTagName(js ? 'script' : 'link');
    for (var i = 0; i < es.length; i++) if (es[i][js ? 'src' : 'href'].indexOf(name) != -1) return true;
    return false;
  },
  stringFormat: function (args) {
    if (arguments.length > 0) {
      var result = this;
      if (arguments.length == 1 && typeof args == 'object') {
        for (var key in args) {
          var reg = new RegExp('({' + key + '})', 'g');
          result = result.replace(reg, args[key]);
        }
      } else {
        for (var i = 0; i < arguments.length; i++) {
          if (arguments[i] == undefined) {
            return '';
          } else {
            var reg = new RegExp('({[' + i + ']})', 'g');
            result = result.replace(reg, arguments[i]);
          }
        }
      }
      return result;
    } else return this;
  },
});
