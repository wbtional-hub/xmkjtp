$.pageLoad(function () {
    PressureMonitoringPoint.init();
});

var PressureMonitoringPoint = {
    viewModel: null,
    stationList: [],
    parameterList: [],
    dict: {},
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        var self = this;
        self.loadData();
    },
    loadData: function () {
        var self = this;
        let typeName = decodeURIComponent($.request('TypeName'));
        if ($.isNullOrEmpty(typeName)) {
            return;
        }
        var getInput = { Sorting: "code asc", TypeName: typeName };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/LoadData/Load',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    var items = data.Result.Items;
                    items = self.processData(items);
                    $.each(items, function (k, p) {
                        $.each(p.pl, function (l, q) {
                            q.t = p.f;
                            q.stationName = p.f;
                            q.view = function () {
                                let data = { SensorName: this.f(), StationName: this.stationName(), ParameterId: this.i(), Unit: this.u() };
                                $.openPage('查看数据', 'QueryData.html', null, data, 1200, 800);
                            }
                            q.cls = '';
                        });
                    });
                    self.viewModel = ko.mapping.fromJS({ stationList: items });
                    //加载站点
                    self.loadStation(self.viewModel);
                    //设置dict
                    $.each(self.viewModel.stationList(), function (i, n) {
                        self.stationList.push(n.i());
                        $.each(n.pl(), function (j, m) {
                            self.parameterList.push(m.i());
                            self.dict[m.i()] = m;
                        });
                    });
                    //刷新数据
                    self.refreshData();
                    //定时5s一次刷新数据
                    setInterval(function () {
                        self.refreshData();
                    }, 5000);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    initStation: function (data) {
        var self = this;
        var temp = $('#temp').html();
        var GroupIdList = [];
        $.each(data, function (i, m) {
            let StationName = m.StationName;
            let DivisionName = m.DivisionName;
            $.each(m.GroupList, function (j, n) {
                GroupIdList.push(n.Id);
                let UpdateTime = self.processTime(n.UpdateTime || '');
                let GroupName = n.GroupName;
                let FullName = StationName + '(' + GroupName + ')';
                let box = $(temp);
                box.find('.ui-station-name').html(FullName);
                box.find('.ui-station-division').html(DivisionName);
                box.find('.ui-station-time').html(UpdateTime);
                $.each(n.SensorList, function (k, p) {
                    let SensorName = p.SensorName;
                    let SensorCode = p.SensorCode;
                    //let Value = p.Value  || '-';
                    let Value = (p.Value == null ? '-' : p.Value);
                    let Unit = p.Unit || '';
                    let row = box.find('tr').eq(k);
                    var info = { SensorName: SensorName, SensorCode: SensorCode, StationName: FullName, Unit: Unit };
                    row.find('.ui-sensor-name').html(SensorName).data('info', info);
                    row.find('.ui-sensor-value').html(Value).attr('key', SensorCode);
                    row.find('.ui-sensor-unit').html(Unit);
                })
                $('#main').append(box);
            });
        });
        $('#main').data('GroupIdList', GroupIdList);
    },
    processTime: function (val) {
        if ($.isNullOrEmpty(val)) {
            return val;
        }
        return val.substr(5, 11);
    },
    refreshData: function () {
        let self = this;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/LoadData/Refresh',
            type: 'POST',
            data: JSON.stringify(self.parameterList),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.each(data.Result, function (i, n) {
                        let p = self.dict[n.ParameterId];
                        if (p && p.v() != n.Value) {
                            p.v(n.Value);
                            p.t(n.Time);
                            if (n.AlarmLevel == '1') {
                                p.cls('ui-value ui-value2 ui-level-one');
                            } else if (n.AlarmLevel == '2') {
                                p.cls('ui-value ui-value2 ui-level-two');
                            } else {
                                p.cls('ui-value ui-value2');
                            }
                        }
                        //if ($.isFunction(self.dict[n.ParameterId]) && self.dict[n.ParameterId]() != n.Value) {
                        //    self.dict[n.ParameterId](n.Value);
                        //}
                        //if (self.dict[n.ParameterId] == null) {
                        //    console.log(n.ParameterId);
                        //}
                    });
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    loadStation: function (viewModel) {
        ko.applyBindings(viewModel);
    },
    processData: function (data) {
        let result = [];
        $.each(data, function (i, m) {
            let dataByTypeName = {};
            $.each(m.pl, function (j, n) {
                if (!dataByTypeName.hasOwnProperty(n.tn)) {
                    dataByTypeName[n.tn] = { f: m.f, i: m.i, n: m.n, pl: [] };
                }
                dataByTypeName[n.tn].pl.push(n);
            });
            result.push(dataByTypeName);
        });
        let newResult = [];
        $.each(result, function (k, p) {
            for (let item in p) {
                newResult.push(p[item]);
            }
        });
        return newResult;
    }, noRepeat: function (arr) {
        let newArr = [];
        for (i = 0; i < arr.length; i++) {
            if (!newArr.includes(arr[i])) {
                newArr.push(arr[i])
            }
        }
        return newArr
    }
};