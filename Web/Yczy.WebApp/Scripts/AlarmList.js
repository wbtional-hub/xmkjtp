$.pageLoad(function () {
    StructureList.init();
});

var StructureList = {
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
                    data: JSON.stringify({LevelValue:4}),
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
            data:  [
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
        let endTime = now.format('YYYY-MM-DD HH:mm:ss');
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
                    url: '../api/services/common/queryData/GetHistoryAlarmList',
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
                { field: 'AlarmLevel', title: '报警等级', width: 15, align: 'center', formatter: self.getAlarmLevel },
                { field: 'StationName', title: '场站', width: 15, align: 'left' },
                { field: 'NoteName', title: '报警参数', width: 20, align: 'center' },
                { field: 'Value', title: '报警值', width: 15, align: 'center', formatter: self.getVal },
                { field: 'ReferenceUpperLimit', title: '参考限值', width: 15, align: 'center', formatter: self.getReferenceVal },
                { field: 'Time', title: '报警时间', width: 20, align: 'center', sortable: true }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看构筑物', 'StructureView.html?id=' + row.Id, null, null, 1200, 800);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'desc' };
        if (!$.isNullOrEmpty(param.order)) {
            data.Sorting = param.order;
        }
        $.extend(data, $('#mainForm').form('get'));
        //if (!$.isNullOrEmpty(data.AlarmReason)) {
        //    data.AlarmReasonList = data.AlarmReason.split(',');
        //    delete data.AlarmReason;
        //}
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
    getVal: function (val, row, index) {
        if (val == null) {
            return '-';
        } else if (val == 0) {
            return val;
        } else {
            return val + ' ' + row.Unit
        }
    },
    getReferenceVal: function (val, row, index) {
        if (row.AlarmType == 'OutOfUpperLimit') {
            if ($.isNullOrEmpty(row.ReferenceUpperLimit)) {
                return '';
            }
            if ($.isNullOrEmpty(row.Unit)) {
                return row.ReferenceUpperLimit
            }
            return row.ReferenceUpperLimit + ' ' + row.Unit;
        } else if (row.AlarmType == 'OutOfLowerLimit') {
            if ($.isNullOrEmpty(row.ReferenceLowerLimit)) {
                return '';
            }
            if ($.isNullOrEmpty(row.Unit)) {
                return row.ReferenceLowerLimit
            }
            return row.ReferenceLowerLimit + ' ' + row.Unit;
        } else {
            return '';
        }
    },
    selectStructure: function (data) {
        $('#GroupName').textbox('setValue', data.GroupName);
        $('#GroupId').textbox('setValue', data.GroupId);
    }
};
