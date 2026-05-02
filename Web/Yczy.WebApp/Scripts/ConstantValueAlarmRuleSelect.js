$.pageLoad(function () {
    ConstantValueAlarmRuleSelect.init();
});

var ConstantValueAlarmRuleSelect = {
    multiselect: false,
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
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

        $('#AlarmRuleName')._textbox();

        $('#AlarmType')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '手机短信', value: 'Sms' },
                { text: '微信', value: 'WeChat' },
                { text: '手机短信和微信', value: 'SmsAndWeChat' }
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
            fitColumns: true,
            striped: true,
            singleSelect: !self.multiselect,
            toolbar: '#toolbar',
            pageSize: 20,
            idField: 'Id',
            treeField: 'ParentId',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/ConstantValueAlarmRule/GetList',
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
                { field: 'AlarmRuleName', title: '报警规则名称', width: 20, align: 'center' },
                {
                    field: 'AlarmType', title: '报警类型', width: 20, align: 'center',
                    formatter: function (value, row, index) {
                        switch (value) {
                            case 'Sms': return '手机短信'; break;
                            case 'WeChat': return '微信'; break;
                            case 'SmsAndWeChat': return '手机短信和微信'; break;
                            default: return '未知'; break;
                        }
                    }
                },
                {
                    field: 'Duration',
                    title: '恒值时长（分钟）',
                    width: 20,
                    align: 'center'
                },
                {
                    field: 'MinRecordNumber',
                    title: '最小记录数（条）',
                    width: 20,
                    align: 'center'
                },
                {
                    field: 'IsEnabled', title: '是否启用', width: 10, align: 'center',
                    formatter: function (value, row, index) {
                        switch (value) {
                            case true: return '是'; break;
                            case false: return '否'; break;
                            default: return '未知'; break;
                        }
                    }
                },
                { field: 'SerialNumber', title: '序号', width: 10, align: 'center' }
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
