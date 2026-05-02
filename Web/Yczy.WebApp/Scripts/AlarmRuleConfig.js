$.pageLoad(function () {
    AlarmRuleConfig.init();
});

var AlarmRuleConfig = {
    stationList: [],
    emptySubData: null,
    editIndex: undefined,
    structureTypeList: [],
    deviceTypeList: [],
    parameterTypeList: [],
    parseRuleList: [],
    parseTextRuleList: [],
    dataTypeList: [{ text: '开关量', value: '开关量' }, { text: '模拟量', value: '模拟量' }, { text: '累计量', value: '累计量' }, { text: '固定量', value: '固定量' }, { text: '解析量', value: '解析量' }],
    isSystematicList: [{ text: '是', value: '是' }, { text: '否', value: '否' }],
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
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicStructureTypeList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "code asc" }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.Name = $.format('{0}({1})', n.Name, n.Code);
                    n.Code = n.Id;
                });
                self.structureTypeList = d.Result.Items;
                self.structureTypeEditor = {
                    type: 'combobox', options: {
                        valueField: 'Code', textField: 'Name', data: d.Result.Items, panelHeight: 200, icons: [], required: true, missingMessage: ''
                    }
                };
            }
        });
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicDeviceTypeList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "code asc" }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.Name = $.format('{0}({1})', n.Name, n.Code);
                    n.Code = n.Id;
                });
                self.deviceTypeList = d.Result.Items;
                self.deviceTypeEditor = { type: 'combobox', options: { valueField: 'Code', textField: 'Name', data: d.Result.Items, panelHeight: 200, icons: [], required: true, missingMessage: '' } };
            }
        });
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicParameterTypeList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "code asc" }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.Name = $.format('{0}({1})', n.Name, n.Code);
                    n.Code = n.Id;
                });
                self.parameterTypeList = d.Result.Items;
                self.parameterTypeEditor = { type: 'combobox', options: { valueField: 'Code', textField: 'Name', data: d.Result.Items, panelHeight: 200, icons: [], required: true, missingMessage: '' } };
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
        $('#AlarmRuleName')._searchbox({
            prompt: '请输入关键字',
            searcher: function (value, name) {
                self.queryGeogname();
            }
        });

        $('#LimitType')._combobox({
            editable: false,
            panelHeight: 100,
            data: [
                { text: '上限', value: 'UpperLimit' },
                { text: '下限', value: 'LowerLimit' },
                { text: '上下限', value: 'UpperAndLowerLimits' }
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

        $('#AlarmRuleId,#ExistAlarmRule')._textbox({
            prompt: '',
            editable: false
        });

        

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

        $('#IsEnabled,#IsTop')._combobox({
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

        $('#import')._linkbutton({
            onClick: function () {
                self.import();
            }
        });

        $('#del')._linkbutton({
            onClick: function () {
                self.del();
            }
        });

        $('#export')._linkbutton({
            onClick: function () {
                self.export();
            }
        });

        $('#save')._linkbutton({
            onClick: function () {
                self.saveData();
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
                    url: '../api/services/common/alarmrule/GetList',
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
                { field: 'AlarmRuleName', title: '名称', width: 70 },
                { field: 'SerialNumber', title: '序号', width: 30, sortable: true }
            ]],
            onSelect: function (index, row) {
                //$('#StationName').textbox('setValue', row.Name);
                //$('#StationCode').textbox('setValue', row.Code);
                //$('#StationId').textbox('setValue', row.Id);
                $('#AlarmRuleId').textbox('setValue', row.Id);
                self.load();
            }
        });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: false,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            pageSize: 200,
            pageList: [200, 300, 500],
            sortName: 'SerialNumber',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var queryData = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basicSensorParameter/GetList',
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
                { field: 'NoteName', title: '注释名', width: 180, align: 'left', styler: function (value, row, index) { return 'font-weight:bold;'; } },
                { field: 'AlarmRuleName', title: '报警规则', width: 100, align: 'center' },
                { field: 'StationName', title: '场站', width: 200, align: 'left' },
                { field: 'StructureTypeName', title: '构筑物', width: 200, align: 'left' },
                { field: 'StructureNo', title: '构筑物序号', width: 80, align: 'center' },
                { field: 'DeviceTypeName', title: '设备', width: 200, align: 'left' },
                { field: 'DeviceNo', title: '设备序号', width: 80, align: 'center' },
                { field: 'ParameterTypeName', title: '参数', width: 180, align: 'left' },
                { field: 'Unit', title: '单位', width: 75, align: 'center' },
                { field: 'SerialNumber', title: '序号', width: 70, align: 'center', sortable: true }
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
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看传感器', 'SensorView.html?id=' + row.Id, null, null, 1200, 800);
    },
    import: function () {
        var self = this;
        var row = $('#tdg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一个规则', 'warning');
            return;
        }
        $.openPage('选择位号', 'SensorParameterSelect.html?AlarmRuleId=' + row.Id, function (d, row) {
            let parameterId = d.Id;
            let alarmRuleId = row.Id;
            let postData = { Id: parameterId, AlarmRuleId: alarmRuleId };
            $.ajax({
                url: '../api/services/common/BasicSensorParameter/UpdateAlarmRule',
                type: 'POST',
                data: JSON.stringify(postData),
                contentType: 'application/json',
                success: function (d) {
                    if (d.Success) {
                        $.show('操作成功');
                        self.reload();
                    }
                }
            });
        }, row, 1200, 800);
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
                let postData = { Id: row.Id, AlarmRuleId: null };
                $.ajax({
                    url: '../api/services/common/BasicSensorParameter/UpdateAlarmRule',
                    type: 'POST',
                    data: JSON.stringify(postData),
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
    reset: function () {
        $('#mainForm').form('reset');
    },
    NumberFormat: function (num) {
        return num < 10 ? '0' + num : num;
    },
    endEditing: function () {
        let self = this;
        if (self.editIndex == undefined) {
            return true
        }
        if ($('#dg').datagrid('validateRow', self.editIndex)) {
            $('#dg').datagrid('endEdit', self.editIndex);
            self.editIndex = undefined;
            return true;
        } else {
            return false;
        }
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
    }
};
