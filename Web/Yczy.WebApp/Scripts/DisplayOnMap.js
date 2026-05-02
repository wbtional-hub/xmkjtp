$.pageLoad(function () {
    DisplayOnMap.init();
});

var DisplayOnMap = {
    oldData: {},
    defaultImgUrl: '../Styles/DisplayOnMap/Images/default.png',
    facilityCategoryList: null,
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;
        var element = document.getElementById('map');
        self.map = new L.Map(element, {
            center: GeoDe.getCenter(),
            zoom: 10,
            layers: [GeoDe.getDefaultLayer()],
            attributionControl: true
        });
        //关闭双击事件
        self.map.off('dblclick');
        self.map.attributionControl.setPrefix('');
        //边界数据
        var daQingBoundary = new Wkt.Wkt().read(DaQingBoundary).toObject({ fillColor: 'transparent' });
        self.boundary = daQingBoundary.addTo(self.map);

        //图例和聚合说明的resize
        $(window).resize(function () {
            self.resizeLegend();
        });
        self.resizeLegend();

        //查看设施，和img加载错误
        $('#map').delegate('.ui-btn-view', 'click', function () {
            var id = $(this).attr('data');
            var name = $(this).attr('val');
            $.openPage(name, 'FacilityView.html?id=' + id, null, null, 1200, 800);
        });
        $('#map').delegate('.ui-btn-edit', 'click', function () {
            var id = $(this).attr('data');
            var name = $(this).attr('val');
            $.openPage(name, 'FacilityEdit.html?id=' + id, function (postData) {
                DisplayOnMap.updateMark(postData);
            }, null, 1200, 800);
        });
        $('#map').delegate('.ui-btn-delete', 'click', function () {
            var id = $(this).attr('data');
            var name = $(this).attr('val');
            $.confirm('确认', '您确认要删除选中的设施吗？', function (r) {
                if (r) {
                    $.ajax({
                        showLoading: true,
                        url: '../api/services/common/Facility/DeleteById',
                        data: { id: id },
                        type: 'GET',
                        success: function (d) {
                            if (d.Success && d.Result) {
                                DisplayOnMap.removeMark(id);
                                $.show('操作成功');
                            }
                        }
                    });
                }
            });
        });

        //隐藏
        $('.ui-legend-collapse').click(function () {
            $(".ui-legend").slideUp("slow", function () {
                $('.ui-legend-remark').removeClass('ui-hide');
            });
        });
        $('.ui-clusterhelp-collapse').click(function () {
            $(".ui-clusterhelp").slideUp("slow", function () {
                $('.ui-clusterhelp-remark').removeClass('ui-hide');
            });
        });

        //展开图例
        $('.ui-legend-remark').click(function () {
            $('.ui-legend-remark').addClass('ui-hide');
            $(".ui-legend").slideDown();
        });

        $('.ui-clusterhelp-remark').click(function () {
            $('.ui-clusterhelp-remark').addClass('ui-hide');
            $(".ui-clusterhelp").slideDown();
        });
    },
    load: function () {
        var self = this;

        //聚合
        var map = self.map;
        var markers = L.markerClusterGroup({ animateAddingMarkers: true, maxClusterRadius: 80, disableClusteringAtZoom: 17 });
        var markersList = [];

        function populate() {
            var allData;
            var postData = {
                SkipCount: 0,
                MaxResultCount: 99999,
                IsHost: true,
                HasWkt: true
            };
            $.ajax({
                async: false,
                url: '../api/services/common/Facility/GetList',
                type: 'POST',
                data: JSON.stringify(postData),
                contentType: 'application/json',
                success: function (d) {
                    if (d.Success) {
                        allData = d.Result.Items
                    }
                }
            });

            $.each(allData, function (i, n) {
                if (n.LocationWkt) {
                    n.LocationWkt = self.convertToGCJ02(n.LocationWkt);
                    //点图标
                    var customIcon = L.divIcon({
                        html: $.format('<span class="ui-map-mark-text">{0}</span>', self.getCategoryName(n.FacilityCategoryId)),
                        className: $.format('ui-map-mark {0}', DisplayOnMap.getIconClass(n.RunningStatus)),
                        iconSize: [25, 41],
                        iconAnchor: [13, 41],
                        popupAnchor: [0, -41]
                    });
                    var obj = new Wkt.Wkt().read(n.LocationWkt).toObject({ dataId: n.Id, icon: customIcon });
                    markersList.push(obj);
                    markers.addLayer(obj);
                    var temp = $('#temp').html();

                    var url = DisplayOnMap.defaultImgUrl;
                    if (n.FirstAttachment && n.FirstAttachment.ThumbnailUrl) {
                        url = '../' + n.FirstAttachment.ThumbnailUrl;
                    }

                    var content = $.format(temp, n.Name, n.DivisionName, n.StandardName, n.CategoryName, n.OrientationName,
                        n.SequenceCode, n.SetUpTime.substr(0, 4), url, n.Id, DisplayOnMap.getRunningStatus(n.RunningStatus));
                    obj.bindPopup(content, { minWidth: 410 });
                }
            });
            return false;
        }
        populate();

        //设置图层信息
        self.drawnItems = markers.addTo(self.map);
        L.control.layers(
            GeoDe.getAllLayers(),
            {
                '绘制层': self.drawnItems,
                '地市边界': self.boundary
            },
            {
                position: 'topright',
                collapsed: false
            }
        ).addTo(map);


        for (var i = 0; i < 100; i++) {
            markers.addLayer(markersList[i]);
        }

        /*
        //Ugly add/remove code
        L.DomUtil.get('populate').onclick = function () {
            var bounds = map.getBounds(),
                southWest = bounds.getSouthWest(),
                northEast = bounds.getNorthEast(),
                lngSpan = northEast.lng - southWest.lng,
                latSpan = northEast.lat - southWest.lat;
            var m = L.marker([
                southWest.lat + latSpan * 0.5,
                southWest.lng + lngSpan * 0.5]);
            markersList.push(m);
            markers.addLayer(m);
        };
        L.DomUtil.get('remove').onclick = function () {
            markers.removeLayer(markersList.pop());
        };
        */
    },
    bindMark: function (n) {
        //绑定Mark
        var self = this;
        if (n.LocationWkt) {
            n.LocationWkt = self.convertToGCJ02(n.LocationWkt);
            //点图标
            var customIcon = L.divIcon({
                html: $.format('<span class="ui-map-mark-text">{0}<span>', self.getCategoryName(n.FacilityCategoryId)),
                className: $.format('ui-map-mark {0}', DisplayOnMap.getIconClass(n.RunningStatus)),
                iconSize: [25, 41],
                iconAnchor: [13, 41],
                popupAnchor: [0, -41]
            });
            var obj = new Wkt.Wkt().read(n.LocationWkt).toObject({ dataId: n.Id, icon: customIcon });
            markersList.push(obj);
            markers.addLayer(obj);
            var temp = $('#temp').html();

            var url = DisplayOnMap.defaultImgUrl;
            if (n.FirstAttachment && n.FirstAttachment.ThumbnailUrl) {
                url = '../' + n.FirstAttachment.ThumbnailUrl;
            }

            var content = $.format(temp, n.Name, n.DivisionName, n.StandardName, n.CategoryName, n.OrientationName,
                n.SequenceCode, n.SetUpTime.substr(0, 4), url, n.Id, DisplayOnMap.getRunningStatus(n.RunningStatus));
            obj.bindPopup(content, { minWidth: 410 });
        }
    },
    updateMark: function (n) {
        //更新Mark
        var self = this;
        //找到这个图层
        var currentLayer;
        DisplayOnMap.drawnItems.eachLayer(function (layer) {
            if (n.Id == layer.options.dataId) {
                currentLayer = layer;
            }
        });

        if (n.LocationWkt) {
            n.LocationWkt = self.convertToGCJ02(n.LocationWkt);
            //更新图标
            var customIcon = L.divIcon({
                html: $.format('<span class="ui-map-mark-text">{0}<span>', self.getCategoryName(n.FacilityCategoryId)),
                className: $.format('ui-map-mark {0}', DisplayOnMap.getIconClass(n.RunningStatus)),
                iconSize: [25, 41],
                iconAnchor: [13, 41],
                popupAnchor: [0, -41]
            });
            currentLayer.setIcon(customIcon);
            //更新坐标
            var obj = new Wkt.Wkt().read(n.LocationWkt).toObject();
            currentLayer.setLatLng(obj.getLatLng());
            //更新Popup Content
            var temp = $('#temp').html();
            var url = DisplayOnMap.defaultImgUrl;
            if (n.FirstAttachment && n.FirstAttachment.ThumbnailUrl) {
                url = '../' + n.FirstAttachment.ThumbnailUrl;
            }
            var content = $.format(temp, n.Name, n.DivisionName, n.StandardName, n.CategoryName, n.OrientationName,
                n.SequenceCode, n.SetUpTime.substr(0, 4), url, n.Id, DisplayOnMap.getRunningStatus(n.RunningStatus));
            currentLayer.setPopupContent(content);
            self.map.panTo(currentLayer.getLatLng());
        } else {
            //删除图标
            self.drawnItems.removeLayer(currentLayer);
        }
    },
    removeMark: function (id) {
        //更新Mark
        var self = this;
        //找到这个图层
        var currentLayer;
        DisplayOnMap.drawnItems.eachLayer(function (layer) {
            if (id == layer.options.dataId) {
                currentLayer = layer;
            }
        });
        if (currentLayer == null) {
            return;
        }
        self.drawnItems.removeLayer(currentLayer);
    },
    getCategoryName: function (id) {
        var self = this;
        if (!self.facilityCategoryList) {
            self.facilityCategoryList = self.getFacilityCategoryList();
        }
        var ret = '';
        $.each(self.facilityCategoryList, function (i, n) {
            if (n.Id == id) {
                ret = n.ParentCategoryName;
                return false;
            }
        });
        if ($.endsWith(ret, '信号设施')) {
            ret = '信';
        } else if ($.endsWith(ret, '电子眼') || $.endsWith(ret, '立杆')) {
            ret = '电';
        } else if ($.endsWith(ret, '显示屏')) {
            ret = '屏';
        }
        return ret;
    },
    getFacilityCategoryList: function () {
        var getInput = {
            IsMain: true,
            MaxResultCount: 200,
            SkipCount: 0,
            Sorting: "categorycode asc"
        };
        var list = [];
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/FacilityCategory/GetList',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.each(data.Result.Items, function (i, n) {
                        list.push({ CategoryName: n.CategoryName, Id: n.Id, ParentCategoryName: n.ParentCategoryName });
                    });
                }
            }
        });
        return list;
    },
    getIconClass: function (val) {
        var config = ['ui-map-mark-normal', 'ui-map-mark-notinstalled', 'ui-map-mark-abnormal', 'ui-map-mark-malfunctioning', 'ui-map-mark-scrapped'];
        var ret = config[val - 1];
        if (ret == null) {
            ret = config[config.length - 1];
        }
        return ret;
    },
    loadImgError: function (sender) {
        var self = this;
        $(sender).attr('src', self.defaultImgUrl);
    },
    resizeLegend: function () {
        var h = $('body').height();
        var legendHeight = h - 220;
        if (legendHeight < 50) {
            legendHeight = 50;
        }
        $('.ui-legend-body').css('max-height', legendHeight + 'px');

        //处理聚合说明
        var clusterhelpHeight = h - 90 - 62;
        if (clusterhelpHeight < 50) {
            legendHeight = 50;
        }
        $('.ui-clusterhelp-body').css('max-height', clusterhelpHeight + 'px');
    },
    getRunningStatus: function (val) {
        var ret = '';
        switch (val.toString()) {
            case '1': ret = '正常'; break;
            case '2': ret = '未安装'; break;
            case '3': ret = '异常'; break;
            case '4': ret = '故障'; break;
            case '9': ret = '报废'; break;
            default: ret = '未知'; break;
        }
        return ret;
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
    }
};