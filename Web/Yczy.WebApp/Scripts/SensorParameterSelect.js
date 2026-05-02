$.pageLoad(function () {
    SensorParameterSelect.init();
});

var SensorParameterSelect = {
    multiselect: false,
    init: function () {
        var self = this;
        self.initDict();
        self.initControls();
    },
    initDict: function () {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicStationList',
            type: 'POST',
            data: JSON.stringify({ SkipCount: 0, Sorting: "code asc", Key: "", LevelValue: 4 }),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    self.stationList = d.Result.Items;
                }
            }
        });
    }, initControls: function () {
        var self = this;
        self.multiselect = $.request('multiselect') == 'true';

        $('#panel')._panel({
            fit: true,
            border: false,
            footer: '#footer'
        });
        $('#layout')._layout({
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
            data: self.stationList,
            textField: 'Name',
            valueField: 'Id'
        });

        $('#IsEnabled,#IsTop')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 66,
            data: [
                { text: '是', value: 'true' }
                , { text: '否', value: 'false' }
            ]
        });

        $('#Key')._textbox();

        $('#DataType')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 'auto',
            data: [
                { text: '开关量', value: 'switch' }
                , { text: '模拟量', value: 'analog' }
                , { text: '累积量', value: 'cumulative' }
                , { text: '固定量', value: 'fixed' }
                , { text: '解析量', value: 'parsed' }
            ]
        });
      
        $('#IsEnabled')._combobox({
            editable: false,
            panelHeight: 67,
            data: [
                { text: '是', value: 'true' },
                { text: '否', value: 'false' }
            ]
        });

        $('#AlarmRuleId')._textbox({
            prompt: '',
            editable: false
        });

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

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $('#select')._linkbutton({
            onClick: function () {
                self.select();
            }
        });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: false,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            pageSize: 200,
            pageList: [200, 300, 500],
            sortName: 'SerialNumber',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var queryData = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basicSensorParameter/GetList',
                    type: 'POST',
                    data: JSON.stringify(queryData),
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
                { field: 'NoteName', title: '注释名', width: 180, align: 'left', styler: function (value, row, index) { return 'font-weight:bold;'; } },
                { field: 'StationName', title: '场站', width: 200, align: 'left' },
                { field: 'StructureTypeName', title: '构筑物', width: 200, align: 'left' },
                { field: 'StructureNo', title: '构筑物序号', width: 80, align: 'center' },
                { field: 'DeviceTypeName', title: '设备', width: 200, align: 'left' },
                { field: 'DeviceNo', title: '设备序号', width: 80, align: 'center' },
                { field: 'ParameterTypeName', title: '参数', width: 180, align: 'left' },
                { field: 'SerialNumber', title: '序号', width: 70, align: 'center', sortable: true }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'serialnumber asc' };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    select: function () {
        var self = this;
        if (self.multiselect) {
            var rows = $('#dg').datagrid('getChecked');
            if (rows == null || rows.length == 0) {
                $.alert('警告', '未选中一行', 'warning');
                return;
            }
            $.closePageAndCallback(rows);
        } else {
            var row = $('#dg').datagrid('getSelected');
            if (row == null) {
                $.alert('警告', '未选中一行', 'warning');
                return;
            }
            $.closePageAndCallback(row);
        }
    },
    close: function () {
        $.closePage();
    },
    reset: function () {
        $('#mainForm').form('reset');
    }
};
