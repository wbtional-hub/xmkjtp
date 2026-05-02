$.pageLoad(function () {
    AlarmShieldingList.init();
});

var AlarmShieldingList = {
    permission: { "all": false, "idList": [] },
    init: function () {
        var self = this;
        self.initPermission();
        self.initControls();
    },
    initPermission: function () {
        var self = this;
        var token = $.cookie('EL-ADMIN-TOEKN');
        if ($.isNullOrEmpty(token)) {
            return;
        }
        $.ajax({
            url: '../../prod-api/api/users/queryDeptId',
            type: 'GET',
            async: false,
            headers: { Authorization: token },
            success: function (d) {
                self.permission = d;
            }
        });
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

        $('#StationId')._combobox({
            prompt: '请选择',
            editable: false,
            panelHeight: '300',
            textField: 'FullName',
            valueField: 'Id',
            loader: function (param, success, error) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/queryData/GetBasicStationList',
                    type: 'POST',
                    data: JSON.stringify({ LevelValue: 4 }),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success(data.Result.Items);
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            loadFilter: function (data) {
                if (!self.permission.all && self.permission.idList.length > 0) {
                    var ret = [];
                    $.each(self.permission.idList, function (i, m) {
                        $.each(data, function (j, n) {
                            if (m == n.Id) {
                                ret.push(n);
                            }
                        });
                    });
                    if (ret.length > 0) {
                        return ret;
                    }
                }
                return data;
            }
        });

        $('#ShieldingReason')._combobox({
            editable: true,
            panelHeight: 'auto',
            data: [
                { text: '设备维护调试', value: '设备维护调试' },
                { text: '比对监测', value: '比对监测' }
            ]
        });

        $('#ShieldingSubmitter')._textbox();

        var endTime = moment().subtract(-1, 'months').format('YYYY-MM-DD HH:mm:00');
        var startTime = moment().subtract(1, 'months').format('YYYY-MM-DD HH:mm:00');
        $('#StartTime')._datetimebox({ value: startTime });
        $('#EndTime')._datetimebox({ value: endTime });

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

        $('#btnCreate')._linkbutton({
            onClick: function () {
                self.create();
            }
        });

        $('#btnUnshield')._linkbutton({
            onClick: function () {
                self.unshield();
            }
        });

        $('#btnView')._linkbutton({
            onClick: function () {
                self.view();
            }
        });

        $('#btnDelete')._linkbutton({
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
            sortName: 'ShieldingSubmitTime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmShielding/GetList',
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
                { field: 'StationName', title: '厂站', width: 10, align: 'left' },
                { field: 'ShieldingStartTime', title: '屏蔽开始时间', width: 12, align: 'center', sortable: true, formatter: self.timeFormatter },
                { field: 'ShieldingEndTime', title: '屏蔽结束时间', width: 12, align: 'center', formatter: self.timeFormatter },
                { field: 'Indicators', title: '屏蔽出水指标', width: 20, align: 'center', formatter: self.getIndicators },
                { field: 'ShieldingReason', title: '屏蔽事由', width: 10, align: 'center' },
                { field: 'ShieldingSubmitter', title: '屏蔽提交人', width:4, align: 'center' },
                { field: 'ShieldingSubmitTime', title: '屏蔽提交时间', width: 12, align: 'center', sortable: true, formatter: self.timeFormatter },
                { field: 'Status', title: '状态', width: 8, align: 'center', formatter: self.statusFormatter }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看', 'AlarmShieldingView.html?id=' + row.Id, null, null, 1200, 830);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        let self = this;
        var data = {
            MaxResultCount: param.rows,
            SkipCount: (param.page - 1) * param.rows,
            Sorting: $.format('{0} {1}', param.sort || 'ShieldingSubmitTime', param.order || 'desc')
        };
        $.extend(data, $('#mainForm').form('get'));
        if (data.StationId === '' || data.StationId === undefined || data.StationId === null) {
            delete data.StationId;
        }
        //正式系统部署时启用权限过滤，测试环境不启用
        //if (!self.permission.all && self.permission.idList.length > 0) {
        //    data.StationIdList = self.permission.idList;
        //}
        return data;
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    reset: function () {
        $('#mainForm').form('reset');
        var endTime = moment().format('YYYY-MM-DD HH:mm:00');
        var startTime = moment().subtract(1, 'months').format('YYYY-MM-DD HH:mm:00');
        $('#StartTime').datetimebox('setValue', startTime);
        $('#EndTime').datetimebox('setValue', endTime);
    },
    timeFormatter: function (value, row, index) {
        if (!value) return '-';
        return moment(value).format('YYYY-MM-DD HH:mm');
    },
    getIndicators: function (value, row, index) {
        var arr = [];
        if (row.HasCod) { arr.push('化学需氧量'); }
        if (row.HasNh3n) { arr.push('氨氮'); }
        if (row.HasTp) { arr.push('总磷'); }
        if (row.HasTn) { arr.push('总氮'); }
        if (row.HasPh) { arr.push('pH'); }
        return arr.length ? arr.join('，') : '-';
    },
    statusFormatter: function (value, row, index) {
        var base = 'display:inline-block;height:24px;line-height:24px;padding:0 8px;color:white;';
        switch (value) {
            case '待生效':
                return '<span style="' + base + 'background-color:#E6A23C;">待生效</span>';
            case '屏蔽中':
                return '<span style="' + base + 'background-color:#67C23A;">屏蔽中</span>';
            case '已过期':
                return '<span style="' + base + 'background-color:#909399;">已过期</span>'; 
            case '已解除':
                return '<span style="' + base + 'background-color:#409EFF;">已解除</span>'; 
            default:
                return s || '-';
        }
    },
    create: function () {
        var self = this;
        $.openPage('新建报警屏蔽', 'AlarmShieldingEdit.html', function () { self.reload(); }, null, 1200, 700);
    },
    unshield: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        if (row.Status == '已过期') {
            $.alert('警告', '该记录已过期，无法解除屏蔽', 'warning');
            return;
        }
        if (row.Status =='已解除') {
            $.alert('警告', '该记录已解除', 'warning');
            return;
        }
        $.openPage('解除屏蔽', 'AlarmShieldingUnshield.html?id=' + row.Id, function () { self.reload(); }, null, 600, 500);
    },
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看', 'AlarmShieldingView.html?id=' + row.Id, null, null, 1200, 830);
    }
};
