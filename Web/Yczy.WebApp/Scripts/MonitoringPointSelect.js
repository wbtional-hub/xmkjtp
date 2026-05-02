$.pageLoad(function () {
    MonitoringPointSelect.init();
});

var MonitoringPointSelect = {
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

        $('#Key')._textbox();

        $('#StationId')._textbox({ value: $.request('stationId') });

        $('#TypeName')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '压力点', value: '压力点' },
                { text: '水质点', value: '水质点' },
                { text: '大用户', value: '大用户' },
                { text: '构筑物', value: '构筑物' }
            ]
        });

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
            sortName: 'SerialNumber',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/BasicMonitoringPoint/GetList',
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
                { field: 'Name', title: '名称', width: 30, align: 'left' },
                { field: 'Code', title: '编码', width: 15, align: 'center', sortable: true },
                { field: 'TypeName', title: '类型', width: 15, align: 'center' },
                { field: 'StationName', title: '所属场站/管网', width: 20, align: 'center' },
                {
                    field: 'IsEnabled', title: '是否启用', width: 10, align: 'center', formatter: function (value, row, index) {
                        switch (value) {
                            case true: return '是'; break;
                            case false: return '否'; break;
                            default: return '未知'; break;
                        }
                    }
                },
                { field: 'SerialNumber', title: '序号', width: 10, align: 'center', sortable: true }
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
