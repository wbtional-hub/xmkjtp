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

        $('#StandardName')._textbox({});

        $('#DivisionCode')._textbox({});

        $('#CategoryCode')._combobox({
            editable: false,
            panelHeight: 240,
            groupField: 'group',
            data: [
                { text: '环岛路口', value: '23650', group: '交通运输附属设施' },
                { text: '桥梁', value: '23610', group: '交通运输附属设施' },
                { text: '隧道', value: '23620', group: '交通运输附属设施' },
                { text: '城市主干路', value: '23512', group: '道路街巷' },
                { text: '城市次干路', value: '23513', group: '道路街巷' },
                { text: '城市支路', value: '23514', group: '道路街巷' },
                { text: '城市快速路', value: '23511', group: '道路街巷' },
                { text: '高速', value: '23215', group: '公路' },
                { text: '国道', value: '23211', group: '公路' },
                { text: '省道', value: '23212', group: '公路' },
                { text: '县道', value: '23213', group: '公路' },
                { text: '乡道', value: '23214', group: '公路' },
                { text: '专用', value: '23216', group: '公路' }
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
                    url: '../api/services/common/Geogname/GetList',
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
                { field: 'StandardName', title: '标准名称', width: 20 },
                { field: 'DivisionName', title: '行政区划', width: 30 },
                { field: 'CategoryName', title: '地名类别', width: 20 },
                { field: 'LastModificationTime', title: '更新时间', width: 20 }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'LastModificationTime DESC' };
        $.extend(data, $('#mainForm').form('get'));
        var inspectionTaskId = $.request('inspectionTaskId');
        if (!$.isNullOrEmpty(inspectionTaskId)) {
            data.InspectionTaskId = inspectionTaskId;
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
    }
};
