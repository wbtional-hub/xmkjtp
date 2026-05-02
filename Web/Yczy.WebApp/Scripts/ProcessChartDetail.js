$.pageLoad(function () {
    ProcessChartDetail.init();
});

var ProcessChartDetail = {
    oldData: {},
    stationId: null,
    stationName: null,
    structureTypeId: null,
    structureNo: null,
    structureName:null,
    dict: [],
    parameterIdList: [],
    init: function () {
        let self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        let self = this;
        self.stationId = $.request('stationId');
        self.structureTypeId = $.request('structureTypeId');
        self.structureNo = $.request('structureNo');
        self.structureName = decodeURIComponent($.request('structureName'));
        self.structureImage = $.request('structureImage');
        
        $.initControls();
    },
    load: function () {
        let self = this;
        $('.ui-main-box').css('background-image', $.format('url(../Styles/FlowImage/{0})', self.structureImage));
        var getInput = self.getQueryData();
        $.ajax({
            showLoading: false,
            url: '../api/services/common/publicQueryData/GetParameterListByGroup',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    var result = data.Result;
                    $.each(result.Items, function (index, item) {
                        $.each(item.Data, function (l, q) {
                            if (!$.isNullOrEmpty(q.Text)) {
                                q.Value = q.Text;
                            }
                            self.parameterIdList.push(q.Id);
                            q.view = function () {
                                let data = { SensorName: this.TagName(), StationName: self.structureName, ParameterId: this.Id(), Unit: this.Unit() };
                                $.openPage('查看历史数据', 'FlowQueryData.html', null, data, 1200, 800);
                            }
                        });
                    });
                    //$.each(result.Items, function (l, q) {
                    //    if (!$.isNullOrEmpty(q.Text)) {
                    //        q.Value = q.Text;
                    //    }
                    //    self.parameterIdList.push(q.Id);
                    //    q.view = function () {
                    //        let data = { SensorName: this.Name(), StationName: self.stationName, ParameterId: this.Id(), Unit: this.Unit() };
                    //        $.openPage('查看历史数据', 'FlowQueryData.html', null, data, 1200, 800);
                    //    }
                    //});
                    self.viewModel = ko.mapping.fromJS(result);
                    //加载站点
                    ko.applyBindings(self.viewModel);
                    //设置dict
                    $.each(self.viewModel.Items(), function (i, n) {
                        $.each(n.Data(), function (j, m) {
                            self.dict[m.Id()] = m.Value;
                        });
                    });

                    //定时10s一次刷新数据
                    //setInterval(function () {
                    //    self.refreshData();
                    //}, 10000);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function (hr) {

            }
        });
    },
    getQueryData: function () {
        let self = this;
        return {
            StationId: self.stationId,
            StationName: self.stationName,
            StructureTypeIdList: [self.structureTypeId],
            StructureNoList: [self.structureNo]
        };
    },
    refreshData: function () {
        let self = this;
        var filterData = self.parameterIdList;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/publicQueryData/RefreshParameterList',
            type: 'POST',
            data: JSON.stringify(filterData),
            contentType: 'application/json',
            success: function (data) {
                $.each(data.Result, function (i, n) {
                    if ($.isFunction(self.dict[n.ParameterId])) {
                        if (!$.isNullOrEmpty(n.Text) && self.dict[n.ParameterId]() != n.Text) {
                            self.dict[n.ParameterId](n.Text);
                        } else if ($.isNullOrEmpty(n.Text) && self.dict[n.ParameterId]() != n.Value) {
                            self.dict[n.ParameterId](n.Value);
                        }
                    }
                    if (self.dict[n.ParameterId] == null) {
                        console.log(n.ParameterId);
                    }
                });
            }
        });
    },
    showEmpty: function () {
        $('body').children().hide();
        $.alert('警告', '找不到对应的构筑物', 'warning');
    },
    showNoData: function () {
        $('body').empty();
        $('body').append('<div style="width:200px;height:200px;margin:0 auto;padding-top:100px;;color: #404040;font-size:16px;text-align:center;">暂无数据</div>');
    },
    close: function () {
        let self = this;
        $.closePage();
    },
    closeAndCall: function () {
        $.closePageAndCallback();
    }
};