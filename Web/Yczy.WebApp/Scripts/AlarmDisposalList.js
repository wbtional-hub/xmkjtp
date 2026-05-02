$.pageLoad(function () {
    AlarmDisposalList.init();
});

var AlarmDisposalList = {
    permission: { "all": false, "idList": [] },
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initPermission();
        self.initControls();
    },
    initPermission: function () {
        let self = this;
        let token = $.cookie('EL-ADMIN-TOEKN');
        if ($.isNullOrEmpty(token)) {
            return;
        }
        $.ajax({
            url: '../../prod-api/api/users/queryDeptId',
            type: 'GET',
            async: false,
            headers: { Authorization: token },
            success: function (d) {
                self.permission = d;
            }
        });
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
            }, loadFilter: function (data) {
                if (!self.permission.all && self.permission.idList.length > 0) {
                    let ret = [];
                    $.each(self.permission.idList, function (i, m) {
                        $.each(data, function (j, n) {
                            if (m == n.Id) {
                                ret.push(n);
                            }
                        });
                    });
                    if (ret.length > 0) {
                        return ret;
                    }
                }
                return data;
            }
        });

        $('#AlarmLevel')._combobox({
            multiple:true,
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

        $('#CurrentStatus')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '待处理', value: '待处理' },
                { text: '处理中', value: '处理中' },
                { text: '已完成', value: '已完成' },
                { text: '未完成', value: '未完成' }
            ]
        });

        $('#AlarmReason')._combobox({
            editable: true,
            panelHeight: 'auto',
            data: [
                { text: '零配件故障', value: '零配件故障' },
                { text: '预处理系统故障', value: '预处理系统故障' },
                { text: '分析系统故障', value: '分析系统故障' },
                { text: '计量系统故障', value: '计量系统故障' },
                { text: '数采仪系统故障', value: '数采仪系统故障' },
                { text: '取样试剂系统故障', value: '取样试剂系统故障' }
            ]
        });

        $('#Measures')._combobox({
            editable: true,
            panelHeight: 'auto',
            data: [
                { text: '更换零配件', value: '更换零配件' },
                { text: '调试、恢复预处理系统', value: '调试、恢复预处理系统' },
                { text: '调试、恢复分析系统', value: '调试、恢复分析系统' },
                { text: '调试、恢复计量系统', value: '调试、恢复计量系统' },
                { text: '重启、调试、恢复数采仪系统', value: '重启、调试、恢复数采仪系统' },
                { text: '调试、恢复试剂取样系统', value: '调试、恢复试剂取样系统' }
            ]
        });


        let now = moment();
        let endTime = now.add(1, 'h').format('YYYY-MM-DD HH:mm:ss');
        let startTime = now.add(-1, 'month').format('YYYY-MM-DD HH:mm:ss');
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

        $('#btnDisposal')._linkbutton({
            onClick: function () {
                self.disposal();
            }
        });

        $('#btnNotify')._linkbutton({
            onClick: function () {
                self.notify();
            }
        });

        $('#btnView')._linkbutton({
            onClick: function () {
                self.view();
            }
        });

        $('#btnArrival')._linkbutton({
            onClick: function () {
                self.arrival();
            }
        });

        $('#btnComplete')._linkbutton({
            onClick: function () {
                self.complete();
            }
        });

        $('#btnExport')._linkbutton({
            onClick: function () {
                self.export();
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
            pageSize: 20,
            sortName: 'Time',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmProcess/GetList',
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
                { field: 'Title', title: '标题', width: 10, align: 'center' },
                { field: 'StationName', title: '厂站', width: 12, align: 'left', },
                { field: 'ParameterName', title: '位号', width: 12, align: 'center', },
                { field: 'ParameterValue', title: '值', width: 10, align: 'center', formatter: self.getVal },
                { field: 'ReferenceValue', title: '参考值', width: 10, align: 'center', formatter: self.getVal },
                { field: 'CurrentStatus', title: '处理状态', width: 8, align: 'center', formatter: self.currentStatusFormatter },
                { field: 'Time', title: '报警时间', width: 10, align: 'center', sortable: true },
                { field: 'ArrivalTime', title: '到达现场时间', width: 10, align: 'center' },
                { field: 'ProcessedTime', title: '处理完成时间', width: 10, align: 'center' }

            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        let self = this;
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: $.format('{0} {1}', param.sort, param.order) };
        var alarmLevelArray = $('#AlarmLevel').combobox('getValues');
        if (alarmLevelArray.length > 0) {
            data.AlarmLevelArray = alarmLevelArray;
        }
        $.extend(data, $('#mainForm').form('get'));
        if (!self.permission.all && self.permission.idList.length > 0) {
            data.StationIdList = self.permission.idList;
        }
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
        $.openPage('查看报警明细', 'AlarmProcessView.html?id=' + row.Id, null, null, 1200, 800);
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
    getVal: function (val, row, index) {
        if (val == null) {
            return '-';
        } else if (val == 0) {
            return val;
        } else {
            return val + ' ' + row.ParameterUnit
        }
    },
    arrival: function () {
        let self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('完成处理', 'ArrivalInfo.html?id=' + row.Id, function () { self.reload(); }, null, 1200, 800);
    },
    complete: function () {
        let self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('完成处理', 'CompletedInfo.html?id=' + row.Id, function () { self.reload(); }, null, 1200, 800);
    },
    export: function () {
        var opt = $('#dg').datagrid('options');
        var data = { Sorting: $.format('{0} {1}', opt.sortName, opt.sortOrder) };
        $.extend(data, $('#mainForm').form('get'));
        var alarmLevelArray = $('#AlarmLevel').combobox('getValues');
        if (alarmLevelArray.length > 0) {
            data.AlarmLevelArray = alarmLevelArray;
        }
        let queryParam = $.param(data);
        debugger
        $('#downloader').attr('src', '../api/services/common/AlarmProcess/ExportReportList?' + queryParam);
    },
    currentStatusFormatter: function (value, row, index) {
        if (value == '待处理') {
            return '<span style=" display:inline-block;background-color:red;color:white;height:24px;line-height:24px;padding:0 5px;">待处理</span>';
        } else if (value == '处理中') {
            return '<span style=" display:inline-block;background-color:#0087fa;color:white;height:24px;line-height:24px;padding:0 5px;">处理中</span>';
        } else if (value == '已完成') {
            return '<span style=" display:inline-block;background-color:green;color:white;height:24px;line-height:24px;padding:0 5px;">已完成</span>';
        } else if (value == '未完成') {
            return '<span style=" display:inline-block;background-color:gray;color:white;height:24px;line-height:24px;padding:0 5px;">未完成</span>';
        }

    }, reload: function () {
        $('#dg').datagrid('reload');
    }
};
