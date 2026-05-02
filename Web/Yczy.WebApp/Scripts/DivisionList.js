$.pageLoad(function () {
    GeognameList.init();
});

var GeognameList = {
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

        $('#DivisionCode')._textbox({
            //required: true,
            //validType: 'email'
        });
        $('#DivisionName')._textbox({});
        $('#LevelNumber')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '市级', value: '2' },
                { text: '区县级', value: '3' },
                { text: '乡镇级', value: '4' }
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
            pageSize: 20,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/division/GetList',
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
                { field: 'DivisionName', title: '行政区划名称', width: 20 },
                { field: 'DivisionCode', title: '行政区划代码', width: 10 },
                { field: 'DivisionFullName', title: '行政区划全称', width: 40 },
                {
                    field: 'LevelNumber', title: '行政区划级别', width: 10, align: 'center',
                    formatter: function (value, row, index) {
                        switch (value) {
                            case 2: return '市级'; break;
                            case 3: return '区县级'; break;
                            case 4: return '乡镇级'; break;
                            default: return value; break;
                        }
                    }
                },
                { field: 'Station', title: '驻地坐标', width: 20 }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'divisioncode asc' };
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
        $.openPage('新建行政区划', 'DivisionEdit.html', self.reload, null, 1200, 360);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('编辑行政区划', 'DivisionEdit.html?id=' + row.Id, self.reload, null, 1200, 360);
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
                    url: '../api/services/common/division/DeleteById',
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
