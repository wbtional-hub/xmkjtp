$.pageLoad(function () {
    OrganizationList.init();
});

var OrganizationList = {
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

        $('#Name')._textbox({});

        $('#TypeValue')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '单位', value: 'Unit' },
                { text: '部门', value: 'Department' },
                { text: '岗位', value: 'Position' }
            ]
        });

        $('#LevelValue')._combobox({
            editable: false,
            panelHeight: 140,
            data: [
                { text: '一级', value: '1' },
                { text: '二级', value: '2' },
                { text: '三级', value: '3' },
                { text: '四级', value: '4' },
                { text: '五级', value: '5' },
                { text: '六级', value: '6' }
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

        $('#dg')._treegrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            idField: 'Id',
            treeField: 'Name',
            pageList: [100, 150, 200, 250, 300],
            pageSize: 200,
            lines: true,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/Organization/GetList',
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
                { field: 'Name', title: '组织名称', width: 25 },
                {
                    field: 'TypeValue', title: '组织类型', width: 25,
                    formatter: function (value, row, index) {
                        var ret;
                        switch (value) {
                            case 'Unit': ret = '单位'; break;
                            case 'Department': ret = '部门'; break;
                            case 'Position': ret = '岗位'; break;
                            default: ret = ''; break;
                        }
                        return ret;
                    }
                },
                {
                    field: 'LevelValue', title: '组织级别', width: 25,
                    formatter: function (value, row, index) {
                        var ret;
                        switch (value) {
                            case 1: ret = '一级'; break;
                            case 2: ret = '二级'; break;
                            case 3: ret = '三级'; break;
                            case 4: ret = '四级'; break;
                            case 5: ret = '五级'; break;
                            case 6: ret = '六级'; break;
                            default: ret = ''; break;
                        }
                        return ret;
                    }
                },
                { field: 'Feature', title: '组织特征', width: 25 }
            ]],
            onDblClickRow: function (row) {
                $.openPage('查看组织', 'OrganizationView.html?id=' + row.Id, null, null, 1200, 600);
            }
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
        $('#dg').treegrid('reload');
    },
    load: function () {
        $('#dg').treegrid('load');
    },
    view: function () {
        var row = $('#dg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看组织', 'OrganizationView.html?id=' + row.Id, null, null, 1200, 600);
    },
    create: function () {
        var self = this;
        $.openPage('新建组织', 'OrganizationEdit.html', self.reload, null, 1200, 600);
    },
    update: function () {
        var row = $('#dg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑组织', 'OrganizationEdit.html?id=' + row.Id, self.reload, null, 1200, 600);
    },
    del: function () {
        var self = this;
        var row = $('#dg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '该记录下所有用户都会被删除，您确认要删除选中的记录吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/Organization/DeleteById',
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
