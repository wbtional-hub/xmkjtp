$.pageLoad(function () {
    RoleList.init();
});

var RoleList = {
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

        $('#Name,#Code')._textbox({});

        $('#IsPublic').combobox({
            editable: false,
            data: [
                { text: '是', value: "true" },
                { text: '否', value: "false" }
            ],
            panelHeight: 70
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

        $('#changePassword')._linkbutton({
            onClick: function () {
                self.changePassword();
            }
        });

        $('#lockout')._linkbutton({
            onClick: function () {
                self.lockout();
            }
        });

        $('#unlock')._linkbutton({
            onClick: function () {
                self.unlock();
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
            idField: 'Id',
            pageList: [20, 30, 50, 100, 200],
            pageSize: 20,
            lines: true,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/Role/GetList',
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
                { field: 'Name', title: '角色名称', width: 10 },
                { field: 'Code', title: '角色代码', width: 10 },
                { field: 'IsDefault', title: '是否默认', width: 10, align: 'center', formatter: function (value, row, index) { return value ? '是' : '否' } },
                { field: 'IsStatic', title: '是否静态', width: 10, align: 'center', formatter: function (value, row, index) { return value ? '是' : '否' } },
                { field: 'IsPublic', title: '是否公开', width: 10, align: 'center', formatter: function (value, row, index) { return value ? '是' : '否' } }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看角色', 'RoleView.html?id=' + row.Id, null, null, 1200, 600);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: '' };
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
        $.openPage('查看角色', 'RoleView.html?id=' + row.Id, null, null, 1200, 600);
    },
    create: function () {
        var self = this;
        $.openPage('新建角色', 'RoleEdit.html', self.reload, null, 1200, 600);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑角色', 'RoleEdit.html?id=' + row.Id, self.reload, null, 1200, 600);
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
                    url: '../api/services/common/Role/DeleteById',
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
