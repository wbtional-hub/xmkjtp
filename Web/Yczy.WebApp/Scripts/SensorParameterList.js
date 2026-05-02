$.pageLoad(function () {
    SensorParameterList.init();
});

var SensorParameterList = {
    emptySubData: null,
    editIndex: undefined,

    structureTypeList: [],
    deviceTypeList: [],
    parameterTypeList: [],
    parseRuleList: [],
    parseTextRuleList: [],

    structureTypeEditor: {},
    deviceTypeEditor: {},
    parameterTypeEditor: {},
    parseRuleEditor: {},
    parseTextRuleEditor: {},
    dataTypeList: [{ text: '开关量', value: '开关量' }, { text: '模拟量', value: '模拟量' }, { text: '累计量', value: '累计量' }, { text: '固定量', value: '固定量' }, { text: '解析量', value: '解析量' }],
    dataTypeEditor: {},
    isSystematicList: [{ text: '是', value: '是' }, { text: '否', value: '否' }],
    isSystematicEditor: {},
    isListEditor: {},
    init: function () {
        var self = this;
        self.initDict();
        self.initControls();
        self.useControls();
    },
    initDict: function () {
        var self = this;
        self.dataTypeEditor = { type: 'combobox', options: { valueField: 'text', textField: 'value', data: self.dataTypeList, panelHeight: 'auto', icons: [], required: true, editable: false, missingMessage: '' } };
        self.isSystematicEditor = { type: 'combobox', options: { valueField: 'text', textField: 'value', data: self.isSystematicList, panelHeight: 'auto', icons: [], required: true, editable: false, missingMessage: '' } };
        self.isEnabledEditor = { type: 'combobox', options: { valueField: 'text', textField: 'value', data: self.isSystematicList, panelHeight: 'auto', icons: [], required: true, editable: false, missingMessage: '' } };
        self.isListEditor = { type: 'combobox', options: { valueField: 'text', textField: 'value', data: self.isSystematicList, panelHeight: 'auto', icons: [], required: false, editable: false, missingMessage: '' } };
        self.isHotEditor = { type: 'combobox', options: { valueField: 'text', textField: 'value', data: self.isSystematicList, panelHeight: 'auto', icons: [], required: false, editable: false, missingMessage: '' } };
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
        $.ajax({
            async: false,
            url: '../api/services/common/parseValueRule/GetList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "serialnumber asc", MaxResultCount: 100 }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.Name = n.Name;
                    n.Code = n.Id;
                });
                self.parseRuleList = d.Result.Items;
                self.parseRuleEditor = { type: 'combobox', options: { valueField: 'Code', textField: 'Name', data: d.Result.Items, panelHeight: 200, required: false, missingMessage: '', editable: false } };
            }
        });
        $.ajax({
            async: false,
            url: '../api/services/common/parseTextRule/GetList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "serialnumber asc", MaxResultCount: 100 }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.Name = n.Name;
                    n.Code = n.Id;
                });
                self.parseTextRuleList = d.Result.Items;
                self.parseTextRuleEditor = { type: 'combobox', options: { valueField: 'Code', textField: 'Name', data: d.Result.Items, panelHeight: 200, required: false, missingMessage: '', editable: false } };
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

        $('#StationKey')._searchbox({
            prompt: '请输入关键字',
            searcher: function (value, name) {
                self.queryGeogname();
            }
        });

        $('#LevelValue')._combobox({
            prompt: '请选择级别',
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '1', value: '1' },
                { text: '2', value: '2' },
                { text: '3', value: '3' },
                { text: '4', value: '4' }
            ]
        });


        /*endregion*/

        $('#mainForm')._form();


        $('#StationName')._textbox({
            prompt: '请在左侧选择',
            editable: false
        });

        $('#StructureName')._textbox({
        });


        $('#StationId,#StationCode')._textbox({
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

        $('#IsList,#IsTop')._combobox({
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

        $('#publish')._linkbutton({
            onClick: function () {
                self.publish();
            }
        });

        $('#create')._linkbutton({
            onClick: function () {
                self.create();
            }
        });

        $('#copy')._linkbutton({
            onClick: function () {
                self.copy();
            }
        });

        $('#update')._linkbutton({
            onClick: function () {
                self.update();
            }
        });

        $('#del')._linkbutton({
            onClick: function () {
                self.removeRow();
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

        $('#tdg')._treegrid({
            fit: true,
            rownumbers: true,
            pagination: false,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbarGeogname',
            idField: 'Id',
            treeField: 'Name',
            sortName: 'code',
            sortOrder: 'asc',
            loader: function (param, success, error) {
                var getInput = self.getGroupQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basic/GetBasicStationList',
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
                { field: 'Name', title: '名称', width: 35 },

            ]],
            onSelect: function (row) {
                $('#StationName').textbox('setValue', row.Name);
                $('#StationCode').textbox('setValue', row.Code);
                $('#StationId').textbox('setValue', row.Id);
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
                { field: 'NoteName', title: '注释名', width: 180, align: 'left', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } }, styler: function (value, row, index) { return 'font-weight:bold;'; } },
                { field: 'ReportedCode', title: '上报位号', width: 100, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } }, sortable: true },
                { field: 'SerialNumber', title: '序号', width: 70, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } }, sortable: true },
                { field: 'DataTypeName', title: '数据类型', width: 90, align: 'center', editor: self.dataTypeEditor },
                { field: 'Unit', title: '单位', width: 75, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'StandardCode', title: '格式化标准位号', width: 220, align: 'center', formatter: self.formatStandardCode, sortable: true },
                { field: 'StationName', title: '场站', width: 200, align: 'left' },
                { field: 'StructureTypeName', title: '构筑物', width: 200, align: 'left', editor: self.structureTypeEditor },
                { field: 'StructureNo', title: '构筑物序号', width: 80, align: 'center', editor: { type: 'numberbox', options: { precision: 0, min: 1, max: 99999, parser: self.formatFiveDigitNumber, required: true, missingMessage: '' } } },
                { field: 'DeviceTypeName', title: '设备', width: 200, align: 'left', editor: self.deviceTypeEditor },
                { field: 'DeviceNo', title: '设备序号', width: 80, align: 'center', editor: { type: 'numberbox', options: { precision: 0, parser: self.formatNumber, required: true, missingMessage: '' } } },
                { field: 'ParameterTypeName', title: '参数', width: 180, align: 'left', editor: self.parameterTypeEditor },
                { field: 'GroupName', title: '组名', width: 180, align: 'left', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'GroupSerialNumber', title: '组序号', width: 70, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'TagName', title: '点位名', width: 180, align: 'left', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'IsSystematicName', title: '是系统参数', width: 90, align: 'center', editor: self.isSystematicEditor },
                { field: 'IsEnabledName', title: '是否启用', width: 80, align: 'center', editor: self.isEnabledEditor },
                { field: 'IsTopName', title: '是否显示', width: 80, align: 'center', editor: self.isSystematicEditor }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getGroupQueryData: function (param) {
        var data = { Sorting: 'code asc' };
        $.extend(data, $('#formGeogname').form('get'));
        return data;
    },
    useControls: function () {
        $('#tdg').treegrid('getPager').pagination({
            links: 5,
            layout: ['prev', 'manual', 'next', 'info'],
            displayMsg: '共{total}条',
        });
        $('#tdg').treegrid('resize');
    },
    queryGeogname: function () {
        $('#groupId').textbox('clear');
        $('#tdg').treegrid('load');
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
    create: function () {
        var self = this;
        var row = $('#tdg').treegrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一个场站', 'warning');
            return;
        }
        //self.append();
        let stationName = $.format('{0}({1})', row.Name, row.Code);
        $.openPage('新建传感器', 'SensorParameterEdit.html', self.reload, { StationId: row.Id, StationName: stationName }, 1200, 800);
    },
    update: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        var self = this;
        $.openPage('编辑传感器', 'SensorParameterEdit.html?id=' + row.Id, self.reload, null, 1200, 800);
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
    }, saveData: function (row) {
        var self = this;
        if (self.endEditing()) {
            var createdList = $('#dg').datagrid('getChanges', 'inserted');
            var deletedList = $('#dg').datagrid('getChanges', 'deleted');
            var updatedList = $('#dg').datagrid('getChanges', 'updated');

            if (createdList.length == 0 && deletedList.length == 0 && updatedList.length == 0) {
                $.alert('提示', '未修改数据', 'info');
                return;
            }

            let postData = { CreatedList: createdList, UpdatedList: updatedList, DeletedList: deletedList }
            $.ajax({
                showLoading: true,
                url: "../api/services/common/basicSensorParameter/Save",
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(postData),
                success: function (data) {
                    if (data.Success) {
                        $.show('操作成功');
                        $('#dg').datagrid('acceptChanges');
                        self.reload();
                    } else {
                        $.alert('提示', data.Error.Message || '错误', 'error');
                    }
                }
            });
        } else {
            $.alert('提示', '请结束行编辑', 'info');
        }
    }, append: function () {
        var self = this;
        if (self.endEditing()) {
            let maxSerialNumber = self.getMaxSerialNumber();
            let stationName = $.format('{0}({1})', $('#StationName').textbox('getValue'), $('#StationCode').textbox('getValue'));
            $('#dg').datagrid('appendRow', { StationName: stationName, StationId: $('#StationId').textbox('getValue'), StructureNo: '01', DeviceNo: '01', DataTypeName: '模拟量', IsSystematicName: '否', IsEnabledName: '是', IsTopName: '否', SerialNumber: maxSerialNumber });
            self.editIndex = $('#dg').datagrid('getRows').length - 1;
            $('#dg').datagrid('selectRow', self.editIndex).datagrid('beginEdit', self.editIndex);
        }
    }, removeRow: function () {
        var self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '确认删除？', function (r) {
            if (r) {
                let rowIndex = $('#dg').datagrid('getRowIndex', row);
                $('#dg').datagrid('deleteRow', rowIndex);
            }
        });
    }, getMaxSerialNumber: function () {
        let numberList = [0];
        let rows = $('#dg').datagrid('getRows');
        $.each(rows, function (index, row) {
            if (row.SerialNumber) {
                numberList.push(parseInt(row.SerialNumber));
            }
        })
        return Math.max.apply(null, numberList) + 10;
    }, copy: function () {
        let self = this;
        if (self.endEditing()) {
            var row = $('#dg').datagrid('getSelected');
            if (row == null) {
                $.alert('警告', '未选中一行传感器参数', 'warning');
                return;
            }
            let rowIndex = $('#dg').datagrid('getRowIndex', row) + 1;
            let newRow = JSON.parse(JSON.stringify(row));
            newRow.Id = 0;
            newRow.SerialNumber = parseInt(row.SerialNumber) + 10;

            $('#dg').datagrid('insertRow', {
                index: rowIndex,
                row: newRow
            });

            let startSerialNumber = parseInt(newRow.SerialNumber);
            let rows = $('#dg').datagrid('getRows');
            for (let i = rowIndex + 1; i < rows.length; i++) {
                startSerialNumber += 10;
                rows[i].SerialNumber = startSerialNumber;
                $('#dg').datagrid('updateRow', {
                    index: i,
                    row: rows[i]
                });
                $('#dg').datagrid('refreshRow', i);
            }
        }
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
    getParseRuleId: function (name) {
        if ($.isNullOrEmpty(name)) {
            return null;
        }
        let self = this;
        let result = 0;
        $.each(self.parseRuleList, function (i, n) {
            if (n.Name == name) {
                result = n.Code;
                return false;
            }
        });
        return result;
    },
    getParseTextRuleId: function (name) {
        if ($.isNullOrEmpty(name)) {
            return null;
        }
        let self = this;
        let result = 0;
        $.each(self.parseTextRuleList, function (i, n) {
            if (n.Name == name) {
                result = n.Code;
                return false;
            }
        });
        return result;
    },
    formatStandardCode: function (value, row, index) {
        if ($.isNullOrEmpty(value)) {
            return '';
        }
        let code = '';
        if (value.length <= 18) {
            code = $.format("{0}-{1}:{2}-{3}:{4}-{5}", value.substr(0, 6), value.substr(6, 2), value.substr(8, 2), value.substr(10, 3), value.substr(13, 2), value.substring(15));
        } else if (value.length <= 21) {
            code = $.format("{0}-{1}:{2}-{3}:{4}-{5}", value.substr(0, 6), value.substr(6, 2), value.substr(8, 5), value.substr(13, 3), value.substr(16, 2), value.substring(18));
        }
        return code;
    },
    export: function () {
        let self = this;
        let opt = $('#dg').datagrid('options');
        let data = { MaxResultCount: opt.pageSize, SkipCount: (opt.pageNumber - 1) * opt.pageSize, Sorting: $.format('{0} {1}', opt.sortName, opt.sortOrder) };
        $.extend(data, $('#mainForm').form('get'));
        let url = '../api/services/common/basicSensorParameter/Export?' + $.param(data);
        $('#downloader').attr('src', url);
    },
    publish: function () {
        var self = this;
        $.confirm('确认', '确认发布吗？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/SyncCacheData/SyncToCache',
                    type: 'GET',
                    success: function (d) {
                        if (d.Success) {
                            $.show('发布成功');
                        }
                    }
                });
            }
        });
    }
};
