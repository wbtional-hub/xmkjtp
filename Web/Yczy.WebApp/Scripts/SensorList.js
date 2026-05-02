$.pageLoad(function () {
    SensorList.init();
});

var SensorList = {
    emptySubData: null,
    init: function () {
        var self = this;
        self.initControls();
        self.useControls();
    },
    initControls: function () {
        var self = this;
        $('#wrapper,#subLayout')._layout({
            border: false,
            fit: true
        });

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        /*region 站点查询*/

        $('#geognameKey')._searchbox({
            prompt: '请输入名称或编码',
            searcher: function (value, name) {
                self.queryGeogname();
            }
        });
        $('#DivisionId,#geognameCategoryCode,#deviceId')._textbox();
        $('#treeDivision')._combogrid({
            editable: false,
            prompt: '请选择所在区划',
            idField: 'code',
            textField: 'name',
            fitColumns: true,
            panelWidth: 230,
            panelHeight: 228,
            data: [
                { name: '思明区', code: '2' },
                { name: '湖里区', code: '3' },
                { name: '集美区', code: '4' },
                { name: '海沧区', code: '5' },
                { name: '同安区', code: '6' },
                { name: '翔安区', code: '7' }
            ],
            columns: [[
                { field: 'name', title: '区划名称', width: 100 }
                //{ field: 'code', title: '区划代码', width: 40 }
            ]],
            onChange: function (newValue, oldValue) {
                var grid = $(this).combogrid('grid');	// 获取数据表格对象
                var row = grid.datagrid('getSelected');	// 获取选择的行
                if (row) {
                    $('#DivisionId').textbox('setValue', row.code);
                } else if ($.isNullOrEmpty(newValue)) {
                    $('#DivisionId').textbox('clear');
                }
                self.queryGeogname();
            }
        });


        /*endregion*/

        $('#mainForm')._form();
        $('#SensorKey,#groupId')._textbox();
        $('#DataType')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 99,
            data: [
                { text: '开关量', value: 'switch' }
                , { text: '模拟量', value: 'analog' }
                , { text: '累积量', value: 'cumulative' }
            ]
        });

        $('#EnableAlarm,#IsDisplay')._combobox({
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

        $('#view')._linkbutton({
            onClick: function () {
                self.view();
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

        $('#gridGeogname')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbarGeogname',
            idField: 'id',
            pageSize: 20,
            sortName: 'code',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var queryData = self.getGroupQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/GroupInfo/GetList',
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
                { field: 'GroupName', title: '构筑物名称', width: 10, formatter: function (val, row, index) { return row.StationName + '(' + val + ')'; } }//self.formatGeogname
            ]],
            onClickRow: function (index, row) {

            }, onBeforeSelect: function (index, row) {
                var selectedRow = $(this).datagrid('getSelected');
                if (!selectedRow) {
                    $('#groupId').textbox('setValue', row.Id);
                    $('#dg').datagrid('load');

                    var n = '传感器列表-' + row.StationName + '(' + row.GroupName + ')';
                    $('#title').html(n);
                    return;
                }
                var selectedIndex = $(this).datagrid('getRowIndex', selectedRow);
                if (selectedIndex == index) {
                    $(this).datagrid('unselectRow', selectedIndex);
                    $('#groupId').textbox('clear');
                    $('#dg').datagrid('load');
                    $('#title').html('传感器列表');
                    return false;
                } else {
                    $('#groupId').textbox('setValue', row.Id);
                    $('#dg').datagrid('load');
                    var n = '传感器列表-' + row.StationName + '(' + row.GroupName + ')';
                    $('#title').html(n);
                }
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
            sortName: 'serialNumber',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var queryData = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/sensor/GetList',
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
                { field: 'SensorName', title: '传感器名称', width: 20, align: 'center', formatter: function (val, row, index) { return $.format('{0}({1})', val, row.SensorCode); } },
                {
                    field: 'EnableAlarm', title: '启用报警', width: 10, align: 'center'
                    , formatter: function (val, row, index) {
                        if (val == null) {
                            return '';
                        }
                        return val ? '启用' : '未启用';
                    }
                },
                {
                    field: 'IsDisplay', title: '是否显示', width: 10, align: 'center'
                    , formatter: function (val, row, index) {
                        if (val == null) {
                            return '';
                        }
                        return val ? '显示' : '不显示';
                    }
                },
                {
                    field: 'DataType', title: '数据类型', width: 10, align: 'center'
                    , formatter: function (val, row, index) {
                        if (val == 'switch') {
                            return '开关量';
                        } else if (val == 'analog') {
                            return '模拟量';
                        } else if (val == 'cumulative') {
                            return '累积量';
                        }
                        return '';
                    }
                },
                { field: 'Unit', title: '单位', width: 5, align: 'center' },
                { field: 'ReferenceUpperLimit', title: '限值（上限）', width: 10, align: 'center' },
                { field: 'ReferenceLowerLimit', title: '限值（下限）', width: 10, align: 'center' },
                { field: 'AlarmRuleName', title: '阈值报警规则', width: 10, align: 'center' },
                { field: 'ConstantValueAlarmRuleName', title: '恒值报警规则', width: 10, align: 'center' },
                { field: 'SerialNumber', title: '序号', width: 5, align: 'center', sortable: true }
            ]],
            onDblClickRow: function (index, row) {
                $.openPage('查看传感器', 'sensorView.html?id=' + row.Id, null, null, 1200, 800);
            }
        });

        $.initControls();
        $.hidePageLoading();
    },

    getGroupQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'serialnumber asc' };
        $.extend(data, $('#formGeogname').form('get'));
        return data;
    },

    useControls: function () {
        $('#gridGeogname').datagrid('getPager').pagination({
            links: 5,
            layout: ['prev', 'manual', 'next', 'info'],
            displayMsg: '共{total}条',
        });
        $('#gridGeogname').datagrid('resize');
    },
    queryGeogname: function () {
        $('#groupId').textbox('clear');
        $('#gridGeogname').datagrid('load');
        $('#dg').datagrid('load');
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'serialnumber asc' };
        return $.extend(data, $('#mainForm').form('get'));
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
        $.openPage('查看传感器', 'SensorView.html?id=' + row.Id, null, null, 1200, 800);
    },
    create: function () {
        var self = this;
        var row = $('#gridGeogname').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一个分组', 'warning');
            return;
        }
        $.openPage('新建传感器', 'SensorEdit.html', self.reload, row, 1200, 800);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑传感器', 'SensorEdit.html?id=' + row.Id, self.reload, null, 1200, 800);
    },
    del: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '该记录关联信息也会被删除，确认要删除吗？', function (r) {
            if (r) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/sensor/DeleteById',
                    data: { id: row.Id },
                    type: 'GET',
                    contentType: 'application/json',
                    success: function (d) {
                        $.show('操作成功');
                        self.reload();
                    }
                });
            }
        });
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    formatGeogname: function (val, row, index) {
        var content = $('#geognameTemplate').html();
        var name = row.StationName + '(' + row.GroupName + ')';
        var category = '类别';
        var division = '区划';
        return $.format(content, name, division + '，' + category, '');
    }, selectDevice: function (data) {
        $('#deviceName').textbox('setValue', data.deviceName);
        $('#deviceId').textbox('setValue', data.Id);
    },
    setTime: function (dataTime) {
        var self = this;
        var myDate = new Date;
        var year = myDate.getFullYear(); //获取当前年
        var mon = myDate.getMonth() + 1; //获取当前月
        var date = myDate.getDate(); //获取当前日
        var h = myDate.getHours();//获取当前小时数(0-23)
        var m = myDate.getMinutes();//获取当前分钟数(0-59)
        var s = myDate.getSeconds();//获取当前秒
        mon = self.NumberFormat(mon);
        date = self.NumberFormat(date);
        h = self.NumberFormat(h);
        m = self.NumberFormat(m);
        s = self.NumberFormat(s);
        var startTime = year + "-" + mon + "-" + date + " " + (h - 1) + ":" + m + ":" + s
        var endTime = year + "-" + mon + "-" + date + " " + h + ":" + m + ":" + s;
        $.extend(dataTime, { startTime: startTime, endTime: endTime });
        return dataTime;
    },
    NumberFormat: function (num) {
        return num < 10 ? '0' + num : num;
    }
};
