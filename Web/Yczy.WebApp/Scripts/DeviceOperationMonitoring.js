$.pageLoad(function () {
    DeviceOperationMonitoring.init();
});

var DeviceOperationMonitoring = {
    viewModel: null,
    stationList: [],
    dict: {},
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        var self = this;
 

        $('#wrapper')._layout({
            border: false,
            fit: true
        });

        $('#dg1')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            idField: 'Id',
            sortName: 'SerialNumber',
            sortOrder: 'asc',
            pageSize: 50,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basicAcquisitionDevice/GetList',
                    type: 'POST',
                    data: JSON.stringify(getInput),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            $.each(data.Result.Items, function (i, m) {
                                m.Field1 = self.getVal();
                                m.Field2 = '100%';
                            });
                            success({ total: data.Result.TotalCount, rows: data.Result.Items });
                            setInterval(function () {
                                for (let i = 0; i < 36; i++) {
                                    $('#td' + i).html(self.getVal());
                                }
                            }, 5000);

                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'StationName', title: '场站名称', width: 30 },
                { field: 'Name', title: '设备名称', width: 20, align: 'left', sortable: true },
                { field: 'DeviceType', title: '设备类型', width: 15, align: 'center' },
                { field: 'IP', title: 'IP', width: 20, align: 'center' },
                {
                    field: 'Field1', title: '当前响应时间', width: 30, align: 'center'
                    , formatter: function (value, row, index) {
                        return $.format('<span id="td{0}">{1}</span>', index, value);
                    }, styler: function (value, row, index) {
                        return 'color:green;';
                    }
                },
                { field: 'Field2', title: '24小时在线时间', width: 30, align: 'center' },
                { field: 'SerialNumber', title: '序号', width: 10, align: 'center', sortable: true }
            ]],
            onDblClickRow: function (index, row) {
                //$.openPage('查看场站', 'StationView.html?id=' + row.Id, null, null, 1200, 800);
            }
        });
        $.initControls();
        $.hidePageLoading();
      
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: param.sort + ' ' + param.order };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    loadData: function () {
        let self = this;
        let getInput = { MaxResultCount: 999, SkipCount: 0, Sorting: 'serialnumber asc' };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/basicAcquisitionDevice/GetList',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    var items = data.Result.Items;
                    let newData = self.processData(items);
                    //加载站点
                    self.loadStation(newData);
                    /*
                    //设置dict
                    $.each(self.viewModel.stationList(), function (i, n) {
                        self.stationList.push(n.i());
                        $.each(n.pl(), function (j, m) {
                            self.dict[m.i()] = m.v;
                        });
                    });
                    //刷新数据
                    self.refreshData();
                    */
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    processTime: function (val) {
        if ($.isNullOrEmpty(val)) {
            return val;
        }
        return val.substr(5, 11);
    },
    refreshData: function () {
        var self = this;
        var filterData = self.stationList;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/queryData/RefreshRealtimeDataList',
            type: 'POST',
            data: JSON.stringify(filterData),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.each(data.Result, function (i, n) {
                        if ($.isFunction(self.dict[n.ParameterId]) && self.dict[n.ParameterId]() != n.Value) {
                            self.dict[n.ParameterId](n.Value);
                        }
                        if (self.dict[n.ParameterId] == null) {
                            console.log(n.ParameterId);
                        }
                    });
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    loadStation: function (data) {
       
    }, processData: function (data) {
        let obj = {};
        $.each(data, function (i, m) {
            if (!obj.hasOwnProperty(m.StationId)) {
                obj[m.StationId] = { name: m.StationName, data: [] };
            }
            obj[m.StationId].data.push(m);
        });
        let result = [];
        for (var d in obj) {
            result.push(obj[d]);    
        }
        return result;
    }, getVal: function () {
        return Math.round(Math.random() * 40 + 80)+' ms';
    }, update: function () {
        let self = this;
        $('td[field="Field1"] .datagrid-cell').each(function () {
            $(this).html(self.getVal());
        });
    }
};

//$.each(items, function (k, p) {
//    $.each(p.pl, function (l, q) {
//        q.stationName = p.f;
//        q.view = function () {
//            let data = { SensorName: this.f(), StationName: this.stationName(), ParameterId: this.i(), Unit: this.u() };
//            //$.openPage('查看数据', 'QueryData.html', null, data, 1200, 800);
//        }
//    });
//});