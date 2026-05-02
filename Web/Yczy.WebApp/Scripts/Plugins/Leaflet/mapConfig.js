var GeoDe = {
    url: {
        normal: 'http://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
        satelliteMap: 'http://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
        satelliteAnnotion: 'http://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}'
    },
    attribution: {
        normal: '<span style="background:url(https://webapi.amap.com/theme/v1.3/logo@1x.png) no-repeat left center;padding-left:80px;">&copy;2020 高德软件 GS(2019)6379号 - 甲测资字11002004 - 京ICP证 070711号 -</span>',
        satellite: '<span style="background:url(https://webapi.amap.com/theme/v1.3/logo@1x.png) no-repeat left center;padding-left:80px;">&copy;2020 高德软件 GS(2020)617号 - Image© DigitalGlobe＆spaceview</span>'
    },
    subdomains: ["1", "2", "3", "4"],
    _allLayers: null,
    init: function () {
        var self = this;
        var normalLayer = L.tileLayer(self.url.normal, { minZoom: 5, maxZoom: 18, attribution: self.attribution.normal, subdomains: self.subdomains });
        var satelliteMapLayer = L.tileLayer(self.url.satelliteMap, { minZoom: 5, maxZoom: 18, attribution: self.attribution.satellite, subdomains: self.subdomains });
        var satelliteAnnotionLayer = L.tileLayer(self.url.satelliteAnnotion, { minZoom: 5, maxZoom: 18, attribution: self.attribution.satellite, subdomains: self.subdomains });
        var satelliteLayer = L.tileLayer(self.url.satelliteMap, { minZoom: 5, maxZoom: 18, attribution: self.attribution.satellite, subdomains: self.subdomains });

        var normal = L.layerGroup([normalLayer]);
        var image2 = L.layerGroup([satelliteMapLayer, satelliteAnnotionLayer]);
        var image3 = L.layerGroup([satelliteLayer]);

        self._allLayers = {
            "标准图": normal,
            "卫星路网图": image2,
            "卫星图": image3
        };
    },
    getAllLayers: function () {
		var self = this;
        return self._allLayers;
    },
    getDefaultLayer: function () {
		var self = this;
        return self._allLayers["标准图"];
    },
    getCenter: function () {
        return [46.588436467245494, 125.10276747340724];
    }
};
GeoDe.init();