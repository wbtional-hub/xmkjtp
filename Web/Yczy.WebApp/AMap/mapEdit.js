////坐标转换方式为 DrawMarker前默认为高德地图，输出默认为GPS
////输入默认为GPS，在调用DrawMarker前转一下
window.mapEdit = {
    map: null,
    cfg: null,
    dom:null,
    Init: function (dom, posi, cfg) {
        ////cfg.dom用于写在输入框
        AMapUI.setDomLibrary($);
        var me = this;
        this.dom = dom;
        AMapUI.loadUI(['control/BasicControl'], function (BasicControl) {
            var center = posi || mapCfg.Center;
            center2 = coordtransform.wgs84togcj02(center[0], center[1]);
            if (!me.map) {
                me.map = new AMap.Map(dom, {
                    resizeEnable: true,
                    center: center2,
                    zooms: [4, 18],//设置地图级别范围
                    zoom: mapCfg.dftZoom
                });
            }
            //缩放控件，显示Zoom值
            me.map.addControl(new BasicControl.Zoom({
                position: 'rb',
                showZoomNum: true
            }));
            //图层切换控件
            me.map.addControl(new BasicControl.LayerSwitcher({
                position: 'rt'
            }));
            me.DrawTools(document.getElementById(dom), posi,center);
            me.DrawMarker(center,cfg.dom);
            me.cfg = cfg;
            if (cfg.cb) {
                cfg.cb.call(me);
            }
        });
    },
    ////重新设置坐标位置
    LocReset: function (loc, dom, cfg) {
        if (loc !== null && loc.length !== 2)
        {
            var ary = loc.split(',');
            loc = [parseFloat(ary[0]),parseFloat(ary[1])];
        }
        cfg = cfg || this.cfg;
        if (this.map == null) {
            this.Init(dom, loc, cfg);
        } else {
            ///GPS坐标转为高德
            this.DrawMarker(loc, this.cfg.dom);
            var southWest = new AMap.LngLat(loc[0],loc[1]);
            var northEast = new AMap.LngLat(loc[0],loc[1]);
            var bounds = new AMap.Bounds(southWest, northEast);
            this.map.setBounds(bounds);
        }
    },
    isNew: false,
    ///设备覆盖物
    marker: null,
    DrawTools: function (dom, posi, dftposi) {
        $(dom).append("<div class='coordsreset' style='cursor:pointer;box-shadow:rgba(0,0,0,0.3) 0px 0px 3px;position:absolute;z-index:0;top:1rem;left:1rem;padding:3px 6px;border-radius:2px;border:1px solid #ccc;background:#fff;'>重置坐标</div>");
        var me = this;
        $(dom).children(".coordsreset").click(function (e) {
            if (posi == null) {
                posi = dftposi;
            }
            me.cfg.edited(posi, true);
            me.DrawMarker(posi);
            e.stopPropagation();
        });
    },
    ClearMarker: function () {
        if (this.marker) {
            this.map.remove(this.marker);
            this.marker = null;
        }
    },
    ///画之前为GPS坐标，话的时候转一下，出来时，转出去
    DrawMarker: function (posi,dom,isgcj) {
        this.ClearMarker();
        if (!isgcj) {
            posi = coordtransform.wgs84togcj02(posi[0],posi[1]);
        }
        this.marker = new AMap.Marker({
            icon: "../AMap/icon/coord4.png",
            position: posi,
            draggable: true
        });
        var me = this;
        this.marker.on('dragging', function (e) {
            var lon = e.lnglat.lng;
            var lat = e.lnglat.lat;
            var lonlat=coordtransform.gcj02towgs84(lon, lat);
            var str = lonlat[0] + "," + lonlat[1];
            if (me.cfg.edited) {
                me.cfg.edited(lonlat,false);
            }
            if (dom) {
                dom.val(str);
            }
        });
        this.map.add(this.marker);
    }
};