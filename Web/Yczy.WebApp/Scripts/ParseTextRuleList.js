$.pageLoad(function () {
    ParseTextRuleList.init();
});

var ParseTextRuleList = {
    init: function () {
        let self = this;
        self.initControls();
    },
    initControls: function () {
        let self = this;
        $('#wrapper')._layout({
            border: false,
            fit: true
        });

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        $('#detail')._panel({
            border: true,
            fit: true,
            header: '#toolbarDetail'
        });

        $('#ui-form,#subForm')._form();

        $('#Name')._textbox();

        $('#NameTwo')._textbox({ editable: false });
        $('#SerialNumber')._numberbox({ editable: false });
        $('#SourceCode')._textbox({
            editable: false,
            multiline: true,
            height: 280
        });
        $('#Remark')._textbox({
            editable: false,
            multiline: true,
            height: 80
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
            idField: 'Id',
            sortName: 'SerialNumber',
            sortOrder: 'desc',
            pageSize: 100,
            pageList: [30, 50, 100, 200],
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/parseTextRule/GetList',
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
                { field: 'Name', title: '名称', width: 60 },
                { field: 'SerialNumber', title: '序号', width: 40, align: 'center' }
            ]],
            onSelect: function (index, row) {
                let id = row.Id;
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/parseTextRule/GetById?id=' + id,
                    type: 'GET',
                    success: function (d) {
                        if (d.Success) {
                            $('#subForm').form('load', d.Result);
                        }
                    }
                });
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'serialnumber asc' };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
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
        var self = this;
        $.openPage('新建解析文本规则', 'ParseTextRuleEdit.html', self.reload, null, 1200, 800);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑解析文本规则', 'ParseTextRuleEdit.html?id=' + row.Id, function () { self.reload(); self.loadDetail($('#Id').val()) }, null, 1200, 800);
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
                    url: '../api/services/common/ParseTextRule/DeleteById',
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
    getTypeName: function (typeCode) {
        let self = this;
        let ret = null;
        $.each(self.typeData, function (i, m) {
            if (m.value == typeCode) {
                ret = m.text;
                return false;
            }
        });
        return ret;
    },
    loadDetail: function (id) {
        $.ajax({
            showLoading: true,
            url: '../api/services/common/parseTextRule/GetById?id=' + id,
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    $('#subForm').form('load', d.Result);
                }
            }
        });
    }
};
