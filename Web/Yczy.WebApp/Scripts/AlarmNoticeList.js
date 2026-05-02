$.pageLoad(function () {
    AlarmNoticeList.init();
});

var AlarmNoticeList = {
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initControls();
    },
    initControls: function () {
        let self = this;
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
                    data: JSON.stringify({ LevelValue: 4 }),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success(data.Result.Items);
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            data: [
                { text: '厂1', value: '1' },
                { text: '厂2', value: '2' },
                { text: '厂3', value: '3' }
            ]
        });


        $('#AlarmLevel')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '一级', value: '1' },
                { text: '二级', value: '2' },
                { text: '三级', value: '3' }
            ]
        });

        $('#AlarmType')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '超上限报警', value: 'OutOfUpperLimit' },
                { text: '超下限报警', value: 'OutOfLowerLimit' }
            ]
        });

        let now = moment();
        let endTime = now.add(1, 'h').format('YYYY-MM-DD HH:mm:ss');
        let startTime = now.add(-1, 'd').format('YYYY-MM-DD HH:mm:ss');
        $('#StartTime')._datetimebox({ value: startTime });
        $('#EndTime')._datetimebox({ value: endTime });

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

        $('#btnConfirmAllData')._linkbutton({
            onClick: function () {
                self.confirmAllData();
            }
        });

        $('#btmConfirmSelectedData')._linkbutton({
            onClick: function () {
                self.confirmSelectedData();
            }
        });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: false,
            toolbar: '#toolbar',
            pageSize: 20,
            sortName: 'CreateTime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmNotice/GetList',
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
                { field: 'ck', checkbox: true },
                { field: 'Title', title: '标题', width: 10, align: 'center' },
                { field: 'ParameterName', title: '位号', width: 20, align: 'left', formatter: self.getName },
                { field: 'ParameterValue', title: '值', width: 10, align: 'center', formatter: self.getVal },
                { field: 'ReferenceValue', title: '参考值', width: 10, align: 'center', formatter: self.getVal},
                { field: 'IsConfirmed', title: '是否确认', width: 10, align: 'center', formatter: self.getIsConfirmed },
                { field: 'ConfirmedRealName', title: '确认人', width: 10, align: 'center' },
                { field: 'Time', title: '报警时间', width: 15, align: 'center', sortable: true },
                { field: 'CreateTime', title: '创建时间', width: 15, align: 'center', sortable: true }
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
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看报警明细', 'AlarmView.html?id=' + row.Id, null, null, 1200, 800);
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    getTypeName: function (typeCode) {
        let self = this;
        let ret = null;
        $.each(self.typeData, function (i, m) {
            if (m.value == typeCode) {
                ret = m.text;
                return false;
            }
        });
        return ret;
    },
    getAlarmLevel: function (val, row, index) {
        let ret = '';
        switch (val) {
            case '1': ret = '一级'; break;
            case '2': ret = '二级'; break;
            case '3': ret = '三级'; break;
        }

        switch (row.AlarmType) {
            case 'OutOfUpperLimit': ret += '超上限'; break;
            case 'OutOfLowerLimit': ret += '超下限'; break;
            case 'ConstantValue': ret += '恒值'; break;
        }
        ret += '报警';
        return ret;
    },
    getIsConfirmed: function (val, row, index) {
        return val ? '<span class="ui-green">是</span>' : '<span>否</span>';
    },
    getVal: function (val, row, index) {
        if (val == null) {
            return '-';
        } else if (val == 0) {
            return val;
        } else {
            return val + ' ' + row.ParameterUnit
        }
    },
    getName: function (val, row, index) {
        return $.format('{0}-{1}', row.StationName, val);
    },
    selectStructure: function (data) {
        $('#GroupName').textbox('setValue', data.GroupName);
        $('#GroupId').textbox('setValue', data.GroupId);
    },
    confirmAllData: function () {
        let self = this;
        $.confirm('确认', '全部确认吗？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/AlarmNotice/ConfirmAllData',
                    type: 'GET',
                    success: function () {
                        $.show('操作成功');
                        self.reload();
                    }
                });
            }
        });
    },
    confirmSelectedData: function () {
        let self = this;
        let rows = $('#dg').datagrid('getChecked');
        if (rows.length == 0) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }

        let idList = [];
        $.each(rows, function (i, n) {
            idList.push(n.Id);
        });

        $.confirm('确认', '选中确认吗？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/AlarmNotice/ConfirmData',
                    type: 'POST',
                    data: JSON.stringify(idList),
                    contentType: 'application/json',
                    success: function () {
                        $.show('操作成功');
                        self.reload();
                    }
                });
            }
        });
    }
};
