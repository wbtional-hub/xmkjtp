$.pageLoad(function () {
    StructureList.init();
});

var StructureList = {
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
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

        $('#ui-form')._form();

        $('#Key')._textbox({});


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
            pagination: false,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            idField: 'Id',
            treeField: 'Name',
            sortName: 'code',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basic/GetBasicStructureTypeList',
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
                { field: 'Name', title: '名称', width: 20 },
                { field: 'Code', title: '编码', width: 20, align: 'left', sortable: true },
                { field: 'FullName', title: '全名', width: 20, align: 'left' },
                { field: 'Pinyin', title: '拼音简写', width: 20, align: 'center' },
                { field: 'SerialNumber', title: '序号', width: 20, align: 'center' }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看场站', 'StationView.html?id=' + row.Id, null, null, 1200, 800);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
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
        $.openPage('查看构筑物', 'StructureView.html?id=' + row.Id, null, null, 1200, 800);
    },
    create: function () {
        var self = this;
        $.openPage('新建构筑物', 'StructureEdit.html', self.reload, null, 1200, 800);
    },
    update: function () {
        var row = $('#dg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑构筑物', 'StructureEdit.html?id=' + row.Id, self.reload, null, 1200, 800);
    },
    del: function () {
        var self = this;
        var row = $('#dg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '您确认要删除选中的记录吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/GroupInfo/DeleteById',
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
        $.each(self.typeData, function (i,m) {
            if (m.value == typeCode) {
                ret = m.text;
                return false;
            }
        });
        return ret;
    }
};
