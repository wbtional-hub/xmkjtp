$.pageLoad(function () {
    AlarmReceiverList.init();
});

var AlarmReceiverList = {
    stationList: [],
    emptySubData: null,
    editIndex: undefined,

    init: function () {
        var self = this;
        self.initDict();
        self.initControls();
        self.useControls();
    },
    initDict: function () {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicStationList',
            type: 'POST',
            data: JSON.stringify({ SkipCount: 0, Sorting: "code asc", Key: "", LevelValue: 4 }),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    self.stationList = d.Result.Items;
                }
            }
        });
    },
    initControls: function () {
        let self = this;
        $('#wrapper,#subLayout')._layout({
            border: false,
            fit: true
        });

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        /*region 站点查询*/
        $('#AlarmReceiverKey')._searchbox({
            prompt: '请输入关键字',
            searcher: function (value, name) {
                self.queryGeogname();
            }
        });

        $('#IsEnabled')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '是', value: 'true' },
                { text: '否', value: 'false' }
            ]
        });
        /*endregion*/

        $('#mainForm')._form();

        $('#StationId')._combobox({
            prompt: '请选择',
            editable: false,
            data: self.stationList,
            textField: 'Name',
            valueField: 'Id'
        });

        $('#AlarmReceiverId')._textbox();

        $('#Key')._textbox();

        $('#DataType')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 'auto',
            data: [
                { text: '开关量', value: 'switch' }
                , { text: '模拟量', value: 'analog' }
                , { text: '累积量', value: 'cumulative' }
                , { text: '固定量', value: 'fixed' }
                , { text: '解析量', value: 'parsed' }
            ]
        });

        $('#ReceiveLevelOneAlarm,#ReceiveLevelTwoAlarm,#ReceiveLevelThreeAlarm')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 66,
            data: [
                { text: '是', value: 'true' }
                , { text: '否', value: 'false' }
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

        $('#subCreate')._linkbutton({
            onClick: function () {
                self.subCreate();
            }
        });

        $('#subUpdate')._linkbutton({
            onClick: function () {
                self.subUpdate();
            }
        });

        $('#subDel')._linkbutton({
            onClick: function () {
                self.subDel();
            }
        });

        $('#tdg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbarGeogname',
            idField: 'Id',
            sortName: 'serialnumber',
            sortOrder: 'desc',
            pageSize: 30,
            pageList: [30, 50, 100],
            loader: function (param, success, error) {
                var getInput = self.getGroupQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmReceiver/GetList',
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
                { field: 'RealName', title: '姓名', width: 22 },
                { field: 'Unit', title: '单位', width: 56 },
                { field: 'SerialNumber', title: '排序', width: 22 }
            ]],
            onSelect: function (index, row) {
                //$('#StationName').textbox('setValue', row.Name);
                //$('#StationCode').textbox('setValue', row.Code);
                //$('#StationId').textbox('setValue', row.Id);
                $('#AlarmReceiverId').textbox('setValue', row.Id);
                self.load();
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
            pageSize: 200,
            pageList: [200, 300, 500],
            sortName: 'Id',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var queryData = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmReceiverAndParameter/GetList',
                    type: 'POST',
                    data: JSON.stringify(queryData),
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
                { field: 'RealName', title: '接收人', width: 65, align: 'center' },
                { field: 'StationName', title: '场站名称', width: 180, align: 'left' },
                { field: 'StructureTypeName', title: '构筑物', width: 120, align: 'left' },
                { field: 'NoteName', title: '注释名', width: 160, align: 'left', styler: function (value, row, index) { return 'font-weight:bold;'; } },
                { field: 'ReceiveLevelOneAlarm', title: '一级报警', width: 80, align: 'center', formatter: self.formatCheckbox },
                { field: 'ReceiveLevelTwoAlarm', title: '二级报警', width: 80, align: 'center', formatter: self.formatCheckbox },
                { field: 'ReceiveLevelThreeAlarm', title: '三级报警', width: 80, align: 'center', formatter: self.formatCheckbox },
                { field: 'LastModificationTime', title: '更新时间', width: 160, align: 'center' }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getGroupQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: $.format('{0} {1}', param.sort, param.order) };
        $.extend(data, $('#formGeogname').form('get'));
        return data;
    },
    useControls: function () {
        $('#tdg').datagrid('getPager').pagination({
            links: 5,
            layout: ['prev', 'manual', 'next', 'info'],
            displayMsg: '共{total}条',
        });
        $('#tdg').datagrid('resize');
    },
    queryGeogname: function () {
        $('#groupId').textbox('clear');
        $('#tdg').datagrid('load');
        $('#dg').datagrid('load');
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: $.format('{0} {1}', param.sort, param.order) };
        return $.extend(data, $('#mainForm').form('get'));
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    subReload: function () {
        $('#tdg').datagrid('reload');
    },
    subLoad: function () {
        $('#tdg').datagrid('load');
    },
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看传感器', 'SensorView.html?id=' + row.Id, null, null, 1200, 800);
    },
    create: function () {
        var self = this;
        $.openPage('新建接收报警位号', 'AlarmReceiverAndParameterEdit.html', function () { self.reload(); }, null, 1200, 600);
    },
    subCreate: function () {
        var self = this;
        $.openPage('新建报警接收人', 'AlarmReceiverEdit.html', function () { self.subReload(); }, null, 1200, 600);
    },
    update: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('编辑接收报警位号', 'AlarmReceiverAndParameterEdit.html?id=' + row.Id, function () { self.reload(); }, null, 1200, 600);
    },
    subUpdate: function () {
        var self = this;
        var row = $('#tdg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('编辑报警接收人', 'AlarmReceiverEdit.html?id=' + row.Id, function () { self.subReload(); }, null, 1200, 600);
    },
    del: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '确认要删除吗？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/AlarmReceiverAndParameter/DeleteById',
                    type: 'GET',
                    data: { Id: row.Id },
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Success) {
                            $.show('操作成功');
                            self.reload();
                        }
                    }
                });
            }
        });
    },
    subDel: function () {
        var self = this;
        var row = $('#tdg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '确认要删除吗？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/AlarmReceiver/DeleteById',
                    type: 'GET',
                    data: { Id: row.Id },
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Success) {
                            $.show('操作成功');
                            self.subReload();
                        }
                    }
                });
            }
        });
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    NumberFormat: function (num) {
        return num < 10 ? '0' + num : num;
    },
    formatNumber: function (s) {
        if (s == null) {
            return '';
        }
        if (s.length == 1) {
            s = s.padLeft(2, '0')
        }
        return s;
    }, formatFiveDigitNumber: function (s) {
        if (s == null) {
            return '';
        }
        if (s.length < 5) {
            s = s.padLeft(5, '0')
        }
        return s;
    }, getCode: function (val) {
        let index = val.lastIndexOf('(') + 1;
        return val.substring(index).replace(')', '');
    }, getMaxSerialNumber: function () {
        let numberList = [0];
        let rows = $('#dg').datagrid('getRows');
        $.each(rows, function (index, row) {
            if (row.SerialNumber) {
                numberList.push(parseInt(row.SerialNumber));
            }
        })
        return Math.max.apply(null, numberList) + 10;
    },
    getStructureTypeId: function (name) {
        let self = this;
        let result = 0;
        $.each(self.structureTypeList, function (i, n) {
            if (n.Name == name) {
                result = n.Code;
                return false;
            }
        });
        return result;
    },
    getDeviceTypeId: function (name) {
        let self = this;
        let result = 0;
        $.each(self.deviceTypeList, function (i, n) {
            if (n.Name == name) {
                result = n.Code;
                return false;
            }
        });
        return result;
    },
    getParameterTypeId: function (name) {
        let self = this;
        let result = 0;
        $.each(self.parameterTypeList, function (i, n) {
            if (n.Name == name) {
                result = n.Code;
                return false;
            }
        });
        return result;
    },
    formatCheckbox: function (value, row, index) {
        if (value) {
            return '<input type="checkbox" checked="checked" readonly="readonly" />';
        } else {
            return '<input type="checkbox"  readonly="readonly" />';
        }
    }
};
