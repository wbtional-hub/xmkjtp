$.pageLoad(function () {
    GeognameReviewList.init();
});

var GeognameReviewList = {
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

        $('#GeognameName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择所在路口', 'GeognameSelect.html', self.selectGeogname, null, 1000, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#GeognameId').textbox('clear');
                }
            }]
        });
        $('#GeognameId')._textbox({});

        $('#FacilityName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择设施', 'FacilitySelect.html', self.selectFacility, null, 1000, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#FacilityId').textbox('clear');
                }
            }]
        });
        $('#FacilityId')._textbox({});

        //处理人
        $('#RealName')._textbox({
        });

        //手机号，微信号
        $('#PhoneNumber')._numberbox({});
        $('#WeChatAccount')._textbox({});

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
            idField: 'Id',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/PublicInquiry/GetGeognameReviewList',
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
                { field: 'Name', title: '关联设施', width: 15 },
                { field: 'StandardName', title: '所在路口', width: 15 },
                { field: 'CongestionLevel', title: '拥堵等级', width: 10, formatter: self.formatCongestionLevel },
                { field: 'WaitingLevel', title: '等待等级', width: 10, formatter: self.formatWaitingLevel },
                { field: 'ConflictLevel', title: '冲突等级', width: 10, formatter: self.formatConflictLevel },
                { field: 'RealName', title: '反馈人姓名', width: 10 },
                { field: 'PhoneNumber', title: '反馈人手机号', width: 15 },
                { field: 'CreationTime', title: '创建时间', width: 15 }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看路口评价', 'GeognameReviewView.html?id=' + row.Id, null, null, 1200, 600);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = {
            MaxResultCount: param.rows,
            SkipCount: (param.page - 1) * param.rows,
            Sorting: 'creationtime desc',
            Status: '待处理'
        };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    selectFacility: function (data) {
        $('#FacilityName').textbox('setValue', data.Name);
        $('#FacilityId').textbox('setValue', data.Id);
    },
    selectGeogname: function (data) {
        $('#GeognameName').textbox('setValue', data.StandardName);
        $('#GeognameId').textbox('setValue', data.Id);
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
        $.openPage('查看路口评价', 'GeognameReviewView.html?id=' + row.Id, null, null, 1200, 600);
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
                    url: '../api/services/common/PublicInquiry/DeleteGeognameReviewById',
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
    formatCongestionLevel: function (val, row, index) {
        var ret = '';
        //拥堵等级
        if (val == 1) {
            ret = '正常';
        } else if (val == 2) {
            ret = '一般';
        } else if (val == 3) {
            ret = '非常';
        }
        return ret;
    },
    formatWaitingLevel: function (val, row, index) {
        var ret = '';
        if (val == 1) {
            ret = '正常';
        } else if (val == 2) {
            ret = '等待较久';
        } else if (val == 3) {
            ret = '等待非常久';
        }
        return ret;
    },
    formatConflictLevel: function (val, row, index) {
        //冲突等级
        var ret = '';
        if (val == 1) {
            ret = '正常';
        } else if (val == 2) {
            ret = '严重';
        } else if (val == 3) {
            ret = '非常严重';
        }
        return ret;
    }
};
