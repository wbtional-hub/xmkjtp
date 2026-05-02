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

        $('#StandardName')._textbox({});


        $('#DivisionCode')._combotreegrid({
            editable: false,
            prompt: '请选择行政区划',
            idField: 'code',
            treeField: 'name',
            textField: 'name',
            fitColumns: true,
            panelWidth: 300,
            loader: function (param, success, error) {
                //var id = param.id || '-1';
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/division/GetAllDivision',
                    type: 'GET',
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success({ total: data.Result.length, rows: data.Result });
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'name', title: '行政区划名称', width: 200 },
                { field: 'code', title: '行政区划代码', width: 100 }
            ]]
        });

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
                { field: 'StandardName', title: '标准名称', width: 20 },
                { field: 'DivisionName', title: '行政区划', width: 30 },
                { field: 'CategoryName', title: '地名类别', width: 20 },
                { field: 'LastModificationTime', title: '更新时间', width: 20 }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看地名', 'GeognameView.html?id=' + row.Id, null, null, 1200, 800);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'LastModificationTime DESC' };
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
        $.openPage('查看地名', 'GeognameView.html?id=' + row.Id, null, null, 1200, 800);
    },
    create: function () {
        var self = this;
        $.openPage('新建地名', 'GeognameEdit.html', self.reload, null, 1200, 800);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑地名', 'geognameedit.html?id=' + row.Id, self.reload, null, 1200, 800);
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
                    url: '../api/services/common/Geogname/DeleteById',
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

