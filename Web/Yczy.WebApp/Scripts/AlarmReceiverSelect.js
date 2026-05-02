$.pageLoad(function () {
    AlarmReceiverSelect.init();
});

var AlarmReceiverSelect = {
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

        $('#Key')._textbox({});

        $('#IsEnabled')._combobox({
            editable: false,
            panelHeight: 'auto',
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
                    url: '../api/services/common/AlarmReceiver/GetList',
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
                { field: 'cb', checkbox: true, hidden: !self.multiselect },
                { field: 'RealName', title: '姓名', width: 20 },
                { field: 'Phone', title: '电话', width: 20, align: 'center' },
                { field: 'Unit', title: '单位', width: 30, align: 'center' },
                { field: 'IsEnabled', title: '是否启用', width: 15, formatter: self.formatCheckbox, align: 'center' },
                { field: 'SerialNumber', title: '序号', width: 15, align: 'center' }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'SerialNumber asc' };
        $.extend(data, $('#mainForm').form('get'));
        var excludedId = $.request('excludedId');
        if (!$.isNullOrEmpty(excludedId)) {
            data.ExcludedId = excludedId;
        }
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
    },
    formatCheckbox: function (value, row, index) {
        if (value) {
            return '<input type="checkbox" checked="checked" readonly="readonly" />';
        } else {
            return '<input type="checkbox"  readonly="readonly" />';
        }
    }
};
