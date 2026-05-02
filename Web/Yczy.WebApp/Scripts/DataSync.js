$.pageLoad(function () {
    DataSync.init();
});

var DataSync = {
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

        $('#StartTime')._datetimebox({});

        $('#EndTime')._datetimebox({});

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
        $('#sync')._linkbutton({
            onClick: function () {
                self.sync();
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
                    url: '../api/services/common/SyncData/GetList',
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
                { field: 'CreateTime', title: '同步时间', width: 20 },
                { field: 'CreatorName', title: '同步用户', width: 20 },
                { field: 'Remarks', title: '备注', width: 60 }
            ]],
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'Id desc' };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    sync: function () {
        var self = this;
        $.ajax({
            url: '../api/services/common/SyncData/SyncToCache',
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                    self.load();
                }
            }
        });
    },
    reset: function () {
        $('#mainForm').form('reset');
    }
};

