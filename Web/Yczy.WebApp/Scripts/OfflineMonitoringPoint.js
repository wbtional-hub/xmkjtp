$.pageLoad(function () {
    OfflineStation.init();
});

var OfflineStation = {
    viewModel: null,
    stationList: [],
    dict: {},
    cid: null,
    init: function () {
        var self = this;
        self.cid = $.cookie('cid');
        //$('#main').delegate('.ui-sensor-name', 'click', function () {
        //    let data = $(this).data('info');
        //    $.openPage('查看监测数据', 'QueryData.html', null, data, 1200, 800);
        //});

        self.initControls();
    },
    initControls: function () {
        var self = this;
        self.loadData();
    },
    loadData: function () {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/services/common/loadData/GetOfflineMonitoringPoint',
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    self.Items = d.Result;
                }
            }
        });
        self.viewModel = ko.mapping.fromJS({ stationList: self.Items });
        //加载站点
        self.loadStation(self.viewModel);
        //setTimeout(function () {
        //    self.refreshData();
        //}, 5000);
        setInterval(function () {
            self.refreshData();
        }, 20000);

    },
    processTime: function (val) {
        if ($.isNullOrEmpty(val)) {
            return val;
        }
        return val.substr(5, 11);
    },
    refreshData: function () {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/services/common/loadData/GetOfflineMonitoringPoint',
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    self.Items = d.Result;
                }
            }
        });
        //self.Items[0].Number = 99;
        //self.Items[0].Child.length = 6;
        //self.Items[1].Number = 88;
        //self.Items[1].Child.length = 5;
        //self.Items[2].Number = 77;
        //self.Items[2].Child.length = 4;
        self.viewModel.stationList.removeAll();
        $.each(self.Items, function (i, n) {
            self.viewModel.stationList.push(ko.mapping.fromJS(n));
        });
    },
    loadStation: function (viewModel) {
        ko.applyBindings(viewModel);
    }
};