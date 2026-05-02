window.baseMap = {
    map: null,
    Init: function (cfg, cb) {
        AMapUI.setDomLibrary($);
        var me = this;
        AMapUI.loadUI(['control/BasicControl'], function (BasicControl) {
            cfg = cfg || mapCfg;
            var center = cfg.Center;
            var center2 = coordtransform.wgs84togcj02(center[0], center[1]);
            console.log(center2);
            cfg.dom = "map";
            me.map = new AMap.Map(cfg.dom, {
                resizeEnable: true,
                center: center2,
                zooms: [4, 18],//设置地图级别范围
                zoom: cfg.dftZoom
            });
            if (BasicControl) {
                //图层切换控件
                me.map.addControl(new BasicControl.LayerSwitcher({
                    position: {
                        top: '20px',
                        right: '80px',
                    }
                }));
                //缩放控件，显示Zoom值
                me.map.addControl(new BasicControl.Zoom({
                    position: {
                        top: '20px',
                        right: '30px',
                    },
                    showZoomNum: true
                }));


            }
            me._InfoWindow = new AMap.InfoWindow({ offset: new AMap.Pixel(10, -30) });
            if (cb) {
                cb();
            }
        });
    },
    ///高亮显示
    HightLight: function (key) {
        if (this.markers != null) {
            for (var i = 0, len = this.markers.length; i < len; i++) {
                var mark = this.markers[i];
                var flg = mark.obj.Id == key;
                mark.setContent(this.markCnt(i, mark.obj, flg));
                var idx = flg ? 100 : i;
                mark.setzIndex(idx);
            }
        }
    },
    markCnt: function (i, obj, light) {
        // var obj = mark.obj;
        var status = obj.Status;
        if (status == undefined) {
            status = '';
        }
        var src = !light ? "../AMap/icon/icon" + status + ".png" : "../AMap/icon/iconsel" + status + ".png";
        var cnt = `<div class="custom-content-marker">
            <div class ="markTitle">${i + 1}</div>
            <img src="${src}"></div>`;
        if (light) {
            var loc = this.GetLoc_(obj.Loc);
            if (loc != null) {
                if (this._InfoWindow != null && this._InfoWindow.getIsOpen()) {
                    this._InfoWindow.open(this.map, loc);
                } else {
                    this.map.setCenter(loc);
                }
            }
        }
        return cnt;
    },
    ///设备覆盖物
    markers: null,
    DrawMarkers: function (rows, cfg) {
        cfg = cfg || { zoomTo: true };
        this.ClearMarkers();
        if (rows == null || rows.length < 1)
            return;
        this.markers = [];
        var locB = this.GetLoc_(rows[0].Loc);
        if (locB == null)
            return;
        var minx = locB[0],
            miny = locB[1],
            maxx = locB[0],
            maxy = locB[1];
        for (var i = 0, len = rows.length; i < len; i++) {
            var loc = this.GetLoc_(rows[i].Loc);
            if (loc == null)
                continue;

            var marker = new AMap.Marker({
                position: loc,
                content: this.markCnt(i, rows[i], false)//,
            });

            var x = loc[0];
            var y = loc[1];
            minx = x < minx ? x : minx;
            maxx = x > maxx ? x : maxx;
            miny = y < miny ? y : miny;
            maxy = y > maxy ? y : maxy;
            ///marker.cnt = cfg.content(rows[i]);
            marker.obj = rows[i];
            marker.Idx = i;
            var me = this;
            marker.on('click', function (e) {
                me.markerClick.call(this, e, cfg.content);
            });

            this.markers.push(marker);
            this.map.add(marker);
        }

        if (cfg.zoomTo) {
            var mybounds = new AMap.Bounds([minx, miny], [maxx, maxy]);
            this.map.setBounds(mybounds);
        }

    },
    marker: null,//单点
    ClearMarker: function () {//清除单点
        if (this.marker) {
            this.map.remove(this.marker);
            this.marker = null;
        }
    },
    DrawMarker: function (lon, lat, dom, cfg) {
        var me = this;
        var loc = [lon, lat];
        cfg = cfg || this.cfg;
        if (this.map == null) {
            this.Init(cfg, function () {
                addMarker();
            });
        } else {
            addMarker();
        }
        function addMarker() {
            me.ClearMarker();
            me.marker = new AMap.Marker({
                icon: new AMap.Icon({
                    image: "/AMap/icon/iconSel.png",
                    size: new AMap.Size(36, 36),
                    imageSize: new AMap.Size(36, 36)
                }),
                position: loc,
                draggable: true
            });
            me.map.add(me.marker);
            if (cfg.cb) {
                cfg.cb.call();
            }
        }
    },
    GetLoc_: function (loc) {
        if (loc == null)
            return null;
        if (loc.length == 2) {
            // return loc;
            return coordtransform.wgs84togcj02(loc[0], loc[1]);
        }
        var k = loc.split(',');
        //return [parseFloat(k[0]), parseFloat(k[1])];
        return coordtransform.wgs84togcj02(parseFloat(k[0]), parseFloat(k[1]));
    },
    ClearMarkers: function () {
        if (this.markers != null) {
            for (var i = 0, len = this.markers.length; i < len; i++) {
                this.map.remove(this.markers[i]);
            }
            this.markers = null;
        }
    },
    markerClick: function (e, func) {
        var me = this;
        var cnt = func(e.target.obj);
        baseMap._InfoWindow.setContent(cnt);
        if (HightLightMarker) {
            HightLightMarker.setContent(baseMap.markCnt(HightLightMarker.Idx, HightLightMarker.obj));
        }
        e.target.setContent(baseMap.markCnt(e.target.Idx, e.target.obj, true));
        if (e.target) {
            HightLightMarker = e.target;
        }
        baseMap._InfoWindow.open(baseMap.map, e.target.getPosition());
    },
    _InfoWindow: null
};
var HightLightMarker = null;//高亮点

$(function () {
    var hash = document.location.hash;
    if (hash.indexOf("baseMap") < 1) {
        $.getScript("https://webapi.amap.com/maps?v=1.4.15&key=c2796679da1f36b24fc423d4c2ba1ff1&plugin=AMap.Scale,AMap.ToolBar,AMap.MapType", function () {
            $.getScript("https://webapi.amap.com/ui/1.0/main.js?v=1.0.11", function () {

                window.baseMap.Init(mapCfg);
            });
        });
    }
});