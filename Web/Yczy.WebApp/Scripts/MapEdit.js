$.pageLoad(function () {
    MapEdit.init();
});

var MapEdit = {
    oldData: null,
    map: null,
    drawnItems: null,
    init: function () {
        var self = this;
        self.initControls();
        self.initMap();
        self.load();
    },
    initControls: function () {
        var self = this;
        $('#panel')._panel({
            border: false,
            fit: true,
            footer: '#footer'
        });
        $('#layout')._layout({
            fit: true,
            border: false
        });

        $('#wkt')._textbox({
            editable: true,
            prompt: '',
            multiline: true,
            height: 100
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $('#reset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });
        $('#clear')._linkbutton({
            onClick: function () {

            }
        });
        $('#save')._linkbutton({
            onClick: function () {
                self.save();
            }
        });

        $.initControls();

        //窗口重置大小事件
        var centerPanel = $('#layout').layout('panel', 'center');
        centerPanel.panel({
            onResize: function (width, height) {
                if (MapEdit.map) {
                    MapEdit.map.invalidateSize(true);
                }
            }
        });
    },
    initMap: function () {
        var self = this;
        self.map = new L.Map('mapBox', {
            center: GeoDe.getCenter(),
            zoom: 13,
            layers: [GeoDe.getDefaultLayer()],
            attributionControl: true
        });

        //关闭双击事件
        self.map.off('dblclick');

        //绘制层组
        self.drawnItems = L.featureGroup().addTo(self.map);

        //设置图层信息
        L.control.layers(
            GeoDe.getAllLayers(),
            {
                '绘制层': self.drawnItems
            },
            {
                position: 'topleft',
                collapsed: false
            }
        ).addTo(self.map);
        self.map.attributionControl.setPrefix('');

        self.map.addControl(new L.Control.Draw({
            edit: {
                featureGroup: self.drawnItems,
                poly: {
                    allowIntersection: false
                }
            },
            draw: {
                polygon: false,
                circle: false,
                circlemarker: false,
                rectangle: false
            },
            position: 'topright'
        }));

        //Finish drawing
        self.map.on(L.Draw.Event.CREATED, function (event) {
            var layer = event.layer;
            layer._layerType = event.layerType;
            self.drawnItems.addLayer(layer);
            self.showWkt();
        });

        //Finish Edited
        self.map.on(L.Draw.Event.EDITED, function (event) {
            self.showWkt();
        });

        //Finish Deleted
        self.map.on(L.Draw.Event.DELETED, function (event) {
            self.showWkt();
        });

        //Start draw
        self.map.on(L.Draw.Event.DRAWSTART, function (event) {
            var layerType = event.layerType;
            var list = self.drawnItems.getLayers();
            for (var i in list) {
                var item = list[i];
                if (item._layerType != layerType) {
                    self.drawnItems.removeLayer(item);
                }
            }
            self.showWkt();
        });

        var postData = $.getPageData('编辑空间位置');
        if (!$.isNullOrEmpty(postData)) {
            self.oldData = postData;
            self.setValue(postData);
        }
    },
    setValue: function (wkt) {
        var stringConst = {
            multilinestring: 'MULTILINESTRING',
            multipoint: 'MULTIPOINT',
            empty: '',
            leftBracket: '(',
            rightBracket: ')',
            separator: '),(',
            replaced: ' (',
            LinestringTemp: 'LINESTRING{0}{1}{2}',
            PointTemp: 'POINT{0}{1}{2}'
        };

        var self = this;
        $.each(self.drawnItems.getLayers(), function (i, n) {
            self.drawnItems.removeLayer(n);
        });
        if (!wkt) {
            return;
        }

        //在文本框显示
        var wktOfWgs84 = wkt;
        $('#wkt').textbox('setValue', wktOfWgs84);

        //转换坐标系
        wkt = self.convertToGCJ02(wkt).replace(stringConst.replaced, stringConst.leftBracket);

        //多个拆分成多个单个再显示
        var tempWkt = wkt;
        var length = wkt.length;
        var list = [];
        if (tempWkt.indexOf(stringConst.multilinestring) == 0) {
            //多线
            tempWkt = tempWkt.substring(16, length - 1);
            $.each(tempWkt.split(stringConst.separator), function (i, n) {
                var val = $.format(
                    stringConst.LinestringTemp,
                    n.startsWith(stringConst.leftBracket) ? stringConst.empty : stringConst.leftBracket,
                    n,
                    n.endsWith(stringConst.rightBracket) ? stringConst.empty : stringConst.rightBracket
                );
                list.push(val);
            });
        } else if (tempWkt.indexOf(stringConst.multipoint) == 0) {
            //多点
            tempWkt = tempWkt.substring(11, length - 1);
            $.each(tempWkt.split(stringConst.separator), function (i, n) {
                var val = $.format(
                    stringConst.PointTemp,
                    n.startsWith(stringConst.leftBracket) ? stringConst.empty : stringConst.leftBracket,
                    n,
                    n.endsWith(stringConst.rightBracket) ? stringConst.empty : stringConst.rightBracket
                );
                list.push(val);
            });
        } else {
            list.push(wkt);
        }
       
        $.each(list, function (i, n) {
            var newLayer = new Wkt.Wkt().read(n).toObject({ color: '#0892fb' }).addTo(self.map);
            self.drawnItems.addLayer(newLayer);
        });

        //适配地图视野
        var singleLayer = new Wkt.Wkt().read(wkt).toObject();
        if (singleLayer.getBounds) {
            self.map.fitBounds(singleLayer.getBounds());
        } else if (singleLayer.getLatLng) {
            self.map.panTo(singleLayer.getLatLng());
        }
    },
    getValue: function () {
        var self = this;
        var allLayers = self.drawnItems.getLayers();
        if (allLayers.length == 0) {
            return null;
        }
        var result = new Wkt.Wkt().fromObject(allLayers[0]);
        for (var i = 1; i < allLayers.length; i++) {
            var current = new Wkt.Wkt().fromObject(allLayers[i]);
            result.merge(current);
        }
        var str = result.write().toString();
        return self.convertToWGS84(str);
    },
    showWkt: function () {
        var self = this;
        var wkt = self.getValue();
        $('#wkt').textbox('setValue', wkt);
    },
    convertToWGS84: function (wkt) {
        var reg = /((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)\s((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)/g;
        wkt = wkt.replace(reg, function (val) {
            var list = val.split(' ');
            var x = parseFloat(list[0]);
            var y = parseFloat(list[1]);
            var result = coordtransform.gcj02towgs84(x, y);
            var ret = result[0] + ' ' + result[1];
            return ret;
        });
        return wkt;
    },
    convertToGCJ02: function (wkt) {
        var reg = /((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)\s((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)/g;
        wkt = wkt.replace(reg, function (val) {
            var list = val.split(' ');
            var x = parseFloat(list[0]);
            var y = parseFloat(list[1]);
            var result = coordtransform.wgs84togcj02(x, y);
            var ret = result[0] + ' ' + result[1];
            return ret;
        });
        return wkt;
    },
    load: function () {
        var self = this;
        $.hidePageLoading();
    },
    save: function () {
        var wkt = $('#wkt').textbox('getValue');
        $.closePageAndCallback(wkt);
    },
    reset: function () {
        var self = this;
        if (!$.isNullOrEmpty(self.oldData)) {
            self.setValue(self.oldData);
        } else {
            self.map.setView(GeoDe.getCenter(), 13);
        }
    },
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
    },
    getPageName() {
        var pageName = '编辑空间位置';
        return pageName;
    }
};