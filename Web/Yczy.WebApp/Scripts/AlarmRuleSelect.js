$.pageLoad(function () {
    GeognameSelect.init();
});

var GeognameSelect = {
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

        $('#LimitType')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '上限', value: 'UpperLimit' },
                { text: '下限', value: 'LowerLimit' },
                { text: '上下限', value: 'UpperAndLowerLimits' }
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
            sortName: 'SerialNumber',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/alarmrule/GetList',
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
                { field: 'AlarmRuleName', title: '报警规则名称', width: 30, align: 'left' },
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
                    field: 'LimitType',
                    title: '上下限类型',
                    width: 20,
                    align: 'center',
                    formatter: function (value, row, index) {
                        switch (value) {
                            case 'UpperLimit': return '上限'; break;
                            case 'LowerLimit': return '下限'; break;
                            case 'UpperAndLowerLimits': return '上下限'; break;
                            default: return '未知'; break;
                        }
                    }
                },
                {
                    field: 'IsEnabled', title: '是否启用', width: 15, align: 'center',
                    formatter: function (value, row, index) {
                        switch (value) {
                            case true: return '是'; break;
                            case false: return '否'; break;
                            default: return '未知'; break;
                        }
                    }
                },
                { field: 'SerialNumber', title: '序号', width: 15, align: 'center', sortable: true }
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
