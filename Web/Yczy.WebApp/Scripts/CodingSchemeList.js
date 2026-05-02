$.pageLoad(function () {
    CodingSchemeList.init();
});

var CodingSchemeList = {
    emptySubData: null,
    editIndex: undefined,

    structureTypeList: [],
    deviceTypeList: [],
    parameterTypeList: [],

    structureTypeEditor: {},
    deviceTypeEditor: {},
    parameterTypeEditor: {},
    dataTypeList: [{ text: '开关量', value: '开关量' }, { text: '模拟量', value: '模拟量' }, { text: '累计量', value: '累计量' }, { text: '固定量', value: '固定量' }],
    dataTypeEditor: {},
    isSystematicList: [{ text: '是', value: '是' }, { text: '否', value: '否' }],
    isSystematicEditor: {},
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

        $('#copy')._linkbutton({
            onClick: function () {
                self.copy();
            }
        });

        $('#del')._linkbutton({
            onClick: function () {
                self.removeRow();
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
            sortName: 'serialnumber',
            sortOrder: 'asc',
            //data: [{ Station: "江东泵站(101101)", a1: "取水泵房(01)", a2: "01", a3: "浊度仪(001)", a4: "01", a5: "浊度(001)", a6: "", a7: "" },
            //{ Station: "江东泵站(101101)", a1: "取水泵房(01)", a2: "01", a3: "流量计(016)", a4: "01", a5: "正向瞬时流量(015)", a6: "", a7: "" },
            //{ Station: "江东泵站(101101)", a1: "取水泵房(01)", a2: "01", a3: "流量计(016)", a4: "01", a5: "正向累计流量(016)", a6: "", a7: "" }],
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
                { field: 'StationName', title: '场站', width: 200, align: 'left' },
                { field: 'StructureTypeName', title: '构筑物类别', width: 200, align: 'left', editor: self.structureTypeEditor },
                { field: 'StructureNo', title: '构筑物序号', width: 80, align: 'center', editor: { type: 'numberbox', options: { precision: 0, min: 1, max: 99, parser: self.formatNumber, required: true, missingMessage: '' } } },
                { field: 'DeviceTypeName', title: '设备类别', width: 200, align: 'left', editor: self.deviceTypeEditor },
                { field: 'DeviceNo', title: '设备序号', width: 80, align: 'center', editor: { type: 'numberbox', options: { precision: 0, parser: self.formatNumber, required: true, missingMessage: '' } } },
                { field: 'ParameterTypeName', title: '参数类型', width: 180, align: 'left', editor: self.parameterTypeEditor },
                { field: 'StandardCode', title: '标准位号', width: 190, align: 'center' },
                { field: 'ScadaCode', title: 'Scada位号', width: 150, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'ReportedCode', title: '上报位号', width: 150, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'DataTypeName', title: '数据类型', width: 90, align: 'center', editor: self.dataTypeEditor },
                { field: 'DataPrecision', title: '数据精度', width: 75, align: 'center', editor: { type: 'numberbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'Unit', title: '单位', width: 75, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'ChineseUnit', title: '中文单位', width: 100, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'SerialNumber', title: '序号', width: 70, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'IsSystematicName', title: '是系统参数', width: 90, align: 'center', editor: self.isSystematicEditor },
                { field: 'BusinessCodeOne', title: '业务编码1', width: 150, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'BusinessCodeTwo', title: '业务编码2', width: 150, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } },
                { field: 'BusinessCodeThree', title: '业务编码3', width: 150, align: 'center', editor: { type: 'textbox', options: { precision: 0, missingMessage: '' } } }
            ]],
            onClickCell: function (index, field, value) {
                if (self.editIndex != index) {
                    self.endEditing();
                }
            },
            onDblClickCell: function (index, field, value) {
                if (self.editIndex != index) {
                    if (self.endEditing()) {
                        $('#dg').datagrid('selectRow', index).datagrid('beginEdit', index);
                        let ed = $('#dg').datagrid('getEditor', { index: index, field: field });
                        if (ed) {
                            ($(ed.target).data('textbox') ? $(ed.target).textbox('textbox') : $(ed.target)).focus();
                        }
                        self.editIndex = index;
                    } else {
                        setTimeout(function () {
                            $('#dg').datagrid('selectRow', self.editIndex);
                        }, 0);
                    }
                }
            },
            onEndEdit: function (index, row, changes) {
                var structureTypeNameEditor = $(this).datagrid('getEditor', {
                    index: index,
                    field: 'StructureTypeName'
                });
                row.StructureTypeName = $(structureTypeNameEditor.target).combobox('getText');
                row.StructureTypeId = self.getStructureTypeId(row.StructureTypeName);

                var deviceTypeNameEditor = $(this).datagrid('getEditor', {
                    index: index,
                    field: 'DeviceTypeName'
                });
                row.DeviceTypeName = $(deviceTypeNameEditor.target).combobox('getText');
                row.DeviceTypeId = self.getDeviceTypeId(row.DeviceTypeName);


                var parameterTypeNameEditor = $(this).datagrid('getEditor', {
                    index: index,
                    field: 'ParameterTypeName'
                });
                row.ParameterTypeName = $(parameterTypeNameEditor.target).combobox('getText');
                row.ParameterTypeId = self.getParameterTypeId(row.ParameterTypeName);


                let station = self.getCode(row.StationName);
                let structure = self.getCode(row.StructureTypeName);
                let device = self.getCode(row.DeviceTypeName);
                let parameterType = self.getCode(row.ParameterTypeName);

                let code = $.format("{0}-{1}:{2}-{3}:{4}-{5}", station, structure, row.StructureNo, device, row.DeviceNo, parameterType);
                row.StandardCode = code;
                console.log(row);
            },
            onBeforeSelect: function () {
                return true;
            }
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
        var data = { Sorting: 'serialnumber asc' };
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
        self.append();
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
            $('#dg').datagrid('appendRow', { StationName: stationName, StationId: $('#StationId').textbox('getValue'), StructureNo: '01', DeviceNo: '01', DataTypeName: '模拟量', IsSystematicName: '否', SerialNumber: maxSerialNumber });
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
            newRow.SerialNumber = row.SerialNumber + 10;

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
    }
};
