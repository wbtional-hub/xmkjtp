$.pageLoad(function () {
    UserSelect.init();
});

var UserSelect = {
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        var self = this;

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

        $('#Name,#PhoneNumber')._textbox({});

        var organizationId = $.request('organizationId');
        if (!$.isNullOrEmpty(organizationId)) {
            $('#OrganizationId').val(organizationId);
            $('#OrganizationName')._textbox({
                prompt: '请选择',
                editable: false,
                buttonText: '',
                icons: []
            });

        } else {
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
        }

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
            onClick: function () {
                self.view();
            }
        });

        $('#select')._linkbutton({
            onClick: function () {
                self.select();
            }
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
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
                { field: 'RealName', title: '真实姓名', width: 10 },
                { field: 'PhoneNumber', title: '手机号', width: 10 },
                { field: 'Email', title: '邮箱', width: 10 }
            ]]
        });

        //设置角色
        var roleId = $.request('roleId');
        if (!$.isNullOrEmpty(roleId)) {
            $('#RoleId').val(roleId);
        }

        $.initControls();

        var organizationName = $.request('organizationName');
        if (!$.isNullOrEmpty(organizationName)) {
            $('#OrganizationName').textbox('setValue', organizationName);
        }
        
        

        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'lastmodificationtime desc', LockoutEnabled: false };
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
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.closePageAndCallback(row);
    },
    close: function () {
        $.closePage('选择用户');
    },
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看用户', 'UserView.html?id=' + row.Id, null, null, 1200, 600);
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    selectParent: function (data) {
        $('#OrganizationName').textbox('setValue', data.Name);
        $('#OrganizationId').val(data.Id);
    }
};
