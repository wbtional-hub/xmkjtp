//天地图
var mapCfg = {
	WebMercator: true,
	Res: null,
	Center: [111.643275701, 32.263562597],
	Level: 19,
	maxZoom: 20,
	VecUrl: "http://t1.tianditu.gov.cn/DataServer?T=vec_w&tk=fbfe2f92cbefa061e14dfab94bb05528&x={x}&y={y}&l={z}",
	CvaUrl: "http://t1.tianditu.gov.cn/DataServer?T=cva_w&tk=fbfe2f92cbefa061e14dfab94bb05528&x={x}&y={y}&l={z}",
	ImgUrl: "http://t1.tianditu.gov.cn/DataServer?T=img_w&tk=fbfe2f92cbefa061e14dfab94bb05528&x={x}&y={y}&l={z}",
	CiaUrl: "http://t1.tianditu.gov.cn/DataServer?T=cia_w&tk=fbfe2f92cbefa061e14dfab94bb05528&x={x}&y={y}&l={z}"
};
var mapOperation = {
	groupMap: null,
	groupImg: null,
	map: null,
	vectorLayer: null,
	polygonLayer: null,
	init: function(callback) {
		var me = this;
		var zoom = 13;
		var center = this.getTransform(mapCfg.Center);
		var ext = mapCfg.WebMercator ? [] : [-180, -90, 180, 90];
		var proj = mapCfg.WebMercator ? "EPSG:3857" : "EPSG:4326";
		var maxZoom = mapCfg.maxZoom;
		var view = new ol.View({
			center: center,
			projection: proj,
			maxZoom: 18,
			zoom: zoom,
			enableRotation: false
		});
		this.groupMap = new ol.layer.Group({
			layers: [
				new ol.layer.Tile({
					source: new ol.source.XYZ({
						extent: ext,
						projection: proj,
						maxZoom: maxZoom,
						url: mapCfg.VecUrl
					})
				}),
				new ol.layer.Tile({
					source: new ol.source.XYZ({
						extent: ext,
						projection: proj,
						maxZoom: maxZoom,
						url: mapCfg.CvaUrl
					})
				})
			],
			visible: true
		});
		this.groupImg = new ol.layer.Group({
			layers: [
				new ol.layer.Tile({
					source: new ol.source.XYZ({
						extent: ext,
						projection: proj,
						maxZoom: maxZoom,
						url: mapCfg.ImgUrl
					})
				}),
				new ol.layer.Tile({
					source: new ol.source.XYZ({
						extent: ext,
						projection: proj,
						maxZoom: maxZoom,
						url: mapCfg.CiaUrl
					})
				})
			],
			visible: false
		});
		var vectorSource = new ol.source.Vector();
		this.vectorLayer = new ol.layer.Vector({
			source: vectorSource
		});
		var polygonSource = new ol.source.Vector();
		this.polygonLayer = new ol.layer.Vector({
			source: polygonSource,
			zIndex: 1
		});
		this.map = new ol.Map({
			view: view,
			controls: [new ol.control.Zoom()],
			layers: [this.groupImg, this.groupMap, this.vectorLayer, this.polygonLayer],
			target: "map",
			loadTilesWhileAnimating: false
		});
		//图层切换
		if (document.getElementById("btnSatellite")) {
			document.getElementById("btnSatellite").onclick = function() {
				me.groupMap.setVisible(false);
				me.groupImg.setVisible(true);
				document.getElementById("btnSatellite").style.display = "none";
				document.getElementById("btnNormal").style.display = "";
			};
		}
		if (document.getElementById("btnNormal")) {
			document.getElementById("btnNormal").onclick = function() {
				me.groupMap.setVisible(true);
				me.groupImg.setVisible(false);
				document.getElementById("btnNormal").style.display = "none";
				document.getElementById("btnSatellite").style.display = "";
			};
		}
		if (document.getElementById("LyrZoomIn")) {
			document.getElementById("LyrZoomIn").onclick = function() {
				var zoom = view.getZoom();
				view.setZoom(zoom + 1);
			};
		}
		if (document.getElementById("LyrZoomOut")) {
			document.getElementById("LyrZoomOut").onclick = function() {
				var zoom = view.getZoom();
				view.setZoom(zoom - 1);
			};
		}
		if (callback) {
			callback();
		}
	},
	//坐标系转换
	getTransform: function(lonLat) {
		if (mapCfg.WebMercator) {
			return ol.proj.transform(lonLat, 'EPSG:4326', 'EPSG:3857');
		} else {
			return ol.proj.transform(lonLat, 'EPSG:3857', 'EPSG:4326');
		}
	},
	//添加单个
	addMarker: function(coord, png, anchor) {
		var me = this;
		var vectorSource = me.vectorLayer.getSource();
		var view = me.map.getView();
		if (png == undefined || png == "") {
			png = "map/css/images/marker.png";
			anchor = [0.5, 0.9];
		}
		var style = new ol.style.Style({
			image: new ol.style.Icon({
				anchor: anchor,
				src: png
			}),
			stroke: new ol.style.Stroke({
				width: 3,
				color: [255, 0, 0, 1]
			})
		});

		var format = new ol.format.WKT();
		var feature = format.readGeometry(coord, {
			dataProjection: 'EPSG:4326',
			featureProjection: 'EPSG:3857'
		});
		if (feature) {
			var type = feature.getType();
			if (feature.getType() == "Point") {
				var featPoint = new ol.Feature(feature);
				featPoint.setStyle(style);
				vectorSource.addFeature(featPoint);
				view.setCenter(feature.getCoordinates());
				if (me.getCurrentLevel() <= 16) {
					view.setZoom(16);
				}
			} else if (type == "LineString") {
				var feLine = new ol.Feature(new ol.geom.LineString(feature.getCoordinates()));
				feLine.setStyle(style);
				vectorSource.addFeature(feLine);
				var ext = vectorSource.getExtent();
				view.fit(ext);
			} else if (type == "MultiPoint") {
				var arr = [];
				for (var i = 0; i < feature.B.length;) {
					var lon = feature.B[i];
					var lat = feature.B[i + 1];
					var lonLat = new ol.geom.Point([lon, lat]);
					var feat = new ol.Feature(lonLat);
					feat.setStyle(style);
					arr.push(feat);
					i = i + 2;
				}
				vectorSource.addFeatures(arr);
				var ext = vectorSource.getExtent();
				view.fit(ext);
			}
		}
	},
	//添加多个
	addMarkers: function(e, png, anchor, isNotWkt) {
		var me = this;
		if (!anchor) {
			anchor = [0.5, 0.9];
		}
		var ary = [];
		for (var i = 0; i < e.length; i++) {
			var text = i + 1;
			var featPoint;
			if (!isNotWkt) {
				var format = new ol.format.WKT();
				var feature = format.readGeometry(e[i].Coords, {
					dataProjection: 'EPSG:4326',
					featureProjection: 'EPSG:3857'
				});
				featPoint = new ol.Feature(feature);
			} else {
				var lonLat = me.getTransform([e[i].lon, e[i].lat]);
				featPoint = new ol.Feature({
					geometry: new ol.geom.Point(lonLat)
				});
				//me.addDefaultMarker(e[i].lon, e[i].lat);
			}
			featPoint.set('attr', e[i]);
			if (!png) {
				png = "css/doorImg/doorbg.png";
				if (text > 99) {
					png = "css/doorImg/doorbg_3.png";
				}
			}
			var style2 = new ol.style.Style({
				image: new ol.style.Icon({
					anchor: anchor,
					src: png
				}),
				stroke: new ol.style.Stroke({
					width: 3,
					color: [255, 0, 0, 1]
				}),
				zIndex: i,
				text: new ol.style.Text({
					font: '12px 宋体',
					text: text.toString(),
					fill: new ol.style.Fill({
						color: '#fff'
					}),
					textAlign: 'center',
					offsetY: -18,
					offsetX: 1
				})
			});
			featPoint.setStyle(style2);
			ary.push(featPoint);
		}
		var vectorSource = me.vectorLayer.getSource();
		var view = me.map.getView();
		vectorSource.addFeatures(ary);

		var ext = vectorSource.getExtent();
		view.fit(ext);
	},
	highlight: function(attr, feat, zIndex) {
		var me = this;
		if (attr.lon && attr.lat) {
			var lonLat = me.getTransform([attr.lon, attr.lat]);
			var feature = new ol.Feature({
				geometry: new ol.geom.Point(lonLat)
			});
			me.addHighlightMarker(lonLat, feat, zIndex);
		} else {
			var format = new ol.format.WKT();
			feature = format.readGeometry(attr.Coords, {
				dataProjection: 'EPSG:4326',
				featureProjection: 'EPSG:3857'
			});
			me.addHighlightMarker(feature.B, feat, zIndex);
		}
		//
		var view = me.map.getView();
		if (attr.list) {
			if (lonLat) {
				view.setCenter(lonLat);
			} else {
				view.setCenter(feature.B);
			}
			var level = me.getCurrentLevel();
			if (level > 18) {
				view.setZoom(level);
			} else {
				view.setZoom(18);
			}
		}
	},
	addHighlightMarker: function(coord, feat, zIndex) {
		var me = this;
		if (me.features && me.features.length > 0) {
			me.clearFeatures();
		}
		var png = "css/doorImg/doorHight.png";
		var anchor = [0.5, 0.9];
		if (feat) {
			var oldStyle = feat.getStyle();
			zIndex = oldStyle.getZIndex();
		}
		zIndex = parseInt(zIndex) + 1;
		var style = new ol.style.Style({
			image: new ol.style.Icon({
				anchor: anchor,
				src: png
			}),
			zIndex: 999999999,
			stroke: new ol.style.Stroke({
				width: 3,
				color: [255, 0, 0, 1]
			}),
			text: new ol.style.Text({
				font: '12px 宋体',
				text: zIndex.toString(),
				fill: new ol.style.Fill({
					color: '#fff'
				}),
				textAlign: 'center',
				offsetY: -18,
				offsetX: 1
			})

		});
		var featPoint = new ol.Feature(new ol.geom.Point(coord));
		me.features[0] = featPoint;
		featPoint.setStyle(style);
		var vectorSource = me.vectorLayer.getSource();
		vectorSource.addFeature(featPoint);
	},
	//画圆
	addCircle: function(lon, lat, radius) {
		var me = this;
		var lonLat = me.getTransform([lon, lat]);
		var feCircle = new ol.Feature(new ol.geom.Circle(lonLat, radius));
		var vectorSource = me.vectorLayer.getSource();
		vectorSource.addFeature(feCircle);
	},
	addPolygon: function(v, callback) {
		var me = this;
		var array = [];
		for (var i = 0; v != null && i < v.length; i++) {
			var lon = v[i].x;
			var lat = v[i].y;
			var lonLat = me.getTransform([lon, lat]);
			array.push(lonLat);
		}
		var polygonFeature = new ol.Feature(
			new ol.geom.Polygon([array]));
		var stylePolygon = new ol.style.Style({
			stroke: new ol.style.Stroke({
				width: 3,
				color: [39, 241, 133, 0.8],
				lineDash: [3]
			}),
			fill: new ol.style.Fill({
				color: [73, 230, 107, 0.4]
			})
		});
		polygonFeature.setStyle(stylePolygon);
		var polygonSource = me.polygonLayer.getSource();
		polygonSource.addFeature(polygonFeature);
		if (callback) {
			callback();
		}
	},
	features: [],
	clearFeatures: function() {
		var me = this;
		var vectorSource = me.vectorLayer.getSource();
		var temp = me.features;
		if (temp && temp.length > 0) {
			for (var i = 0; i < temp.length; i++) {
				var feat = temp[i];
				if (feat) {
					var array = vectorSource.getFeatures();
					if (array.contain(feat)) {
						vectorSource.removeFeature(feat);
					}
				}
			}
		}
	},
	//获取当前等级
	getCurrentLevel: function() {
		var view = this.map.getView();
		return view.getZoom();
	},
	getClickCoords: function(cb) {
		//alert(11);
		//console.log('11');
		var me = this;
		me.map.on('singleclick', function(evt) {
			//alert(22);
			var coordinate = evt.coordinate;
			coordinate = ol.proj.transform(coordinate, 'EPSG:3857', 'EPSG:4326');
			var lonLat = ol.coordinate.toStringXY(coordinate, 6);
			if (cb) {
				lonLat = lonLat.replace(/\s*/g, "");
				cb(lonLat);
			}
		});
	},
	//点击事件
	loadPopupClick: function(callback) {
		var me = this;
		////鼠标移动事件，终端上会有问题
		function getFeat(evt) {
			var feat = me.map.forEachFeatureAtPixel(evt.pixel, function(f, layer) {
				return f;
			});
			return feat;
		}
		me.map.on("click", function(e) {
			var feat = getFeat(e);
			if (feat) {
				var itm = feat.get("attr");
				if (itm != undefined) {
					me.highlight(itm, feat, null);
					callback(itm);
				}
			}
		});
	},
	//清除
	clearAll: function() {
		var me = this;
		var vectorSource = me.vectorLayer.getSource();
		vectorSource.clear();
	},
	setZoom: function(level) {
		var view = this.map.getView();
		view.setZoom(level);
	}
};

////////
