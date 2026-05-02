$.pageLoad(function () {
    UserList.init();
});

var UserList = {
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

        $('#Name,#PhoneNumber')._textbox({});

        $('#OrganizationName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择组织', 'OrganizationSelect.html?excludedId=' + $('#Id').val(), self.selectParent, null, 1200, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#OrganizationId').val('');
                }
            }]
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

        $('#permission')._linkbutton({
            onClick: function () {
                self.setPermission();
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
                    url: '../api/services/common/User/GetList',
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
                { field: 'UserName', title: '用户名', width: 10 },
                { field: 'RealName', title: '真实姓名', width: 5 },
                { field: 'PhoneNumber', title: '手机号', width: 10 },
                { field: 'Email', title: '邮箱', width: 10 },
                { field: 'OrganizationName', title: '所在组织', width: 10 },
                { field: 'LockoutEnabled', title: '是否锁定', width: 5, align: 'center', formatter: function (value, row, index) { return value ? '是' : '否' } },
                { field: 'LockoutEnd', title: '锁定日期', width: 12 },
                { field: 'CreationTime', title: '创建时间', width: 12 }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看用户', 'UserView.html?id=' + row.Id, null, null, 1200, 600);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'lastmodificationtime desc' };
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
        $.openPage('查看用户', 'UserView.html?id=' + row.Id, null, null, 1200, 600);
    },
    create: function () {
        var self = this;
        $.openPage('新建用户', 'UserEdit.html', self.reload, null, 1200, 600);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑用户', 'UserEdit.html?id=' + row.Id, self.reload, null, 1200, 600);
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
                    url: '../api/services/common/User/DeleteById',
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
    },
    selectParent: function (data) {
        $('#OrganizationName').textbox('setValue', data.Name);
        $('#OrganizationId').val(data.Id);
    },
    changePassword: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('更改密码', 'ChangePassword.html?id=' + row.Id, null, null, 600, 350);
    },
    lockout: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '您确认要锁定选中的用户吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/User/Lockout',
                    data: { id: row.Id },
                    type: 'GET',
                    success: function (d) {
                        if (d.Success) {
                            if (d.Result == null) {
                                $.alert('该用户不存在');
                            } else if (d.Result) {
                                $.show('操作成功');
                                self.reload();
                            } else {
                                $.alert('错误', '操作失败', 'error');
                            }
                        }
                    }
                });
            }
        });
    },
    unlock: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '您确认要取消锁定选中的用户吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/User/Unlock',
                    data: { id: row.Id },
                    type: 'GET',
                    success: function (d) {
                        if (d.Success) {
                            if (d.Result == null) {
                                $.alert('该用户不存在');
                            } else if (d.Result) {
                                $.show('操作成功');
                                self.reload();
                            } else {
                                $.alert('错误', '操作失败', 'error');
                            }
                        }
                    }
                });
            }
        });
    },
    setPermission: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('设置数据权限', 'DataPermissionEdit.html?id=' + row.Id, null, {UserId:row.Id}, 760, 700);
    }
};
