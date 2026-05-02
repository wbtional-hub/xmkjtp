$.pageLoad(function () {
    WaterVolumeAndQualityList.init();
});

var WaterVolumeAndQualityList = {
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

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        $('#ui-form')._form();

        $('#StationId')._combobox({
            prompt: '请选择',
            editable: false,
            panelHeight: '300',
            textField: 'FullName',
            valueField: 'Id',
            loader: function (param, success, error) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/queryData/GetBasicStationList',
                    type: 'POST',
                    data: JSON.stringify({LevelValue:4}),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            data.Result.Items.unshift({Id:'0',FullName:'集团'});
                            success(data.Result.Items);
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            }
        });

        $('#TimeLevel')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '日数据', value: 'Daily', selected: true },
                { text: '月数据', value: 'Monthly' }
            ]
        });


        $('#StartTime')._datebox({ value:new Date().format('yyyy-01-01') });

        $('#EndTime')._datebox({});


        $('#btnReset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });

        $('#btnQuery')._linkbutton({
            onClick: function () {
                self.load();
            }
        });

        $('#view')._linkbutton({
            onClick: self.view
        });

        $('#create')._linkbutton({
            onClick: function () {
                self.create();
            }
        });

        $('#update')._linkbutton({
            onClick: function () {
                self.update();
            }
        });

        $('#del')._linkbutton({
            onClick: function () {
                self.del();
            }
        });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            pageSize: 50,
            pageList: [50, 100, 150, 200],
            sortName: 'CollectedTime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/waterVolumeAndQuality/GetList',
                    type: 'POST',
                    data: JSON.stringify(getInput),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success({ total: data.Result.TotalCount, rows: data.Result.Items });
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'StationName', title: '厂站', width: 25, align: 'left' },
                {
                    field: 'CollectedTime', title: '时间', width: 15, align: 'center', sortable: true,
                    formatter: function (value, row, index) {
                        if (value) {
                            return value.substring(0, 10);
                        }
                        return '';
                    }
                },
                {
                    field: 'TimeLevel', title: '数据类型', width: 15, align: 'center',
                    formatter: function (value, row, index) {
                        if (value == 'Daily') {
                            return '日数据';
                        } else if (value == 'Monthly') {
                            return '月数据';
                        }
                        return '';
                    } },
                { field: 'InflowVolume', title: '进水量(吨)', width: 15, align: 'center' },
                { field: 'OutflowVolume', title: '出水量(吨)', width: 15, align: 'center' },
                { field: 'CodRemovalAmount', title: '化学需氧量(吨)', width: 20, align: 'center' },
                { field: 'Nh3nRemovalAmount', title: '氨氮(吨)', width: 15, align: 'center' },
                { field: 'TpRemovalAmount', title: '总磷(吨)', width: 15, align: 'center' },
                { field: 'TnRemovalAmount', title: '总氮(吨)', width: 15, align: 'center' },
                { field: 'SsRemovalAmount', title: '悬浮物(吨)', width: 15, align: 'center' }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: $.format('{0} {1}', param.sort, param.order) };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    create: function () {
        var self = this;
        $.openPage('新建水质和去除量', 'WaterVolumeAndQualityEdit.html', self.reload, null, 1200, 800);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑水质和去除量', 'WaterVolumeAndQualityEdit.html?id=' + row.Id, self.reload, null, 1200, 800);
    },
    del: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '您确认要删除选中的记录吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/WaterVolumeAndQuality/DeleteById',
                    data: { id: row.Id },
                    type: 'GET',
                    success: function (d) {
                        if (d.Success && d.Result) {
                            $.show('操作成功');
                            self.reload();
                        }
                    }
                });
            }
        });
    },
    reset: function () {
        $('#mainForm').form('reset');
    }
};
