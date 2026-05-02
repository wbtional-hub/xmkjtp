$.pageLoad(function () {
    StationRemoteControl.init();
});

var StationRemoteControl = {
    viewModel: null,
    stationList: [],
    idList: [],
    dict: {},
    dictText: {},
    currentState: null,
    cid: null,
    init: function () {
        var self = this;
        if ($.isNullOrEmpty($.cookie('cid'))) {
            $.cookie('cid', Math.random().toString().substr(2, 10));
        }
        self.cid = $.cookie('cid');

        $('#main').delegate('.ui-sensor-name', 'click', function () {
            let data = $(this).data('info');
            $.openPage('查看监测数据', 'QueryData.html', null, data, 1200, 800);
        });
        self.initControls();
    },
    initControls: function () {
        var self = this;
        self.loadData();
    },
    loadData: function () {
        var self = this;
        $.ajax({
            showLoading: true,
            url: '../api/services/common/queryData/GetRealtimeDataList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "code asc" }),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    var items = data.Result.Items;
                    $.each(items, function (i, m) {
                        if (m.pl && m.pl.length > 0) {
                            $.each(m.pl, function (j, n) {
                                self.idList.push(n.i);
                                n.open = function () { self.changeState(this.i(), true); };
                                n.close = function () { self.changeState(this.i(), false); };
                            });
                        }
                    });
                    self.viewModel = ko.mapping.fromJS({ stationList: items });
                    window.a = self.viewModel;

                    //加载站点
                    self.loadStation(self.viewModel);
                    //设置dict
                    $.each(self.viewModel.stationList(), function (i, n) {
                        self.stationList.push(n.i());
                        $.each(n.pl(), function (j, m) {
                            self.dict[m.i()] = m.v;
                            self.dictText[m.i()] = m.txt;
                        });
                    });
                    //刷新数据
                    self.refreshData();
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
        var self = this;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/remoteControl/ReadRealtimeData',
            type: 'POST',
            data: JSON.stringify(self.idList),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.each(data.Result, function (i, n) {
                        if ($.isFunction(self.dict[n.Id])) {
                            if (self.dict[n.Id]() != n.Value) {
                                self.dict[n.Id](n.Value);
                            }
                        }
                        if ($.isFunction(self.dictText[n.Id])) {
                            if (self.dictText[n.Id]() != n.Text) {
                                self.dictText[n.Id](n.Text);
                            }
                        }
                    });
                    setTimeout(function () { self.refreshData(); }, 5000);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    loadStation: function (viewModel) {
        ko.applyBindings(viewModel);
    },
    changeState: function (id, state) {
        let self = this;
        //if (self.currentState == state) {
        //    $.alert('警告', '操作太频繁');
        //    return;
        //}
        $.confirm('确认', '您确认要操作吗？', function (r) {
            if (r) {
                let postData = { Cid: self.cid, Id: id, Value: state };
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/remoteControl/WriteData',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(postData),
                    success: function (d) {
                        console.log(d.Result);
                        if (d.Result.Success) {
                            $.show('操作成功');
                            self.currentState = null;
                        } else if (d.Result.ErrorCode == 1002) {
                        } else {
                            $.alert('错误', d.Result.Message, 'error');
                        }
                    }
                });
            }
        });
    }
};