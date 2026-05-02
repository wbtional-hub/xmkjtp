$.pageLoad(function () {
    ParseValueRuleEdit.init();
});

var ParseValueRuleEdit = {
    oldData: {},
    boolData: [{ text: '是', value: '是' }, { text: '否', value: '否' }],
    dataTypeList: [
        { text: '开关量', value: '开关量' }
        , { text: '模拟量', value: '模拟量' }
        , { text: '累积量', value: '累积量' }
        , { text: '固定量', value: '固定量' }
        , { text: '解析量', value: '解析量' }
    ],
    init: function () {
        let self = this;
        self.initDict();
        self.initControls();
        self.load();
    },
    initDict: function () {
        let self = this;
        $.ajax({
            async: false,
            url: '../api/services/common/basic/GetBasicStructureTypeList',
            type: 'POST',
            data: JSON.stringify({ Sorting: "code asc" }),
            contentType: 'application/json',
            success: function (d) {
                $.each(d.Result.Items, function (i, n) {
                    n.text = $.format('{0}({1})', n.Name, n.Code);
                    n.value = n.Id;
                });
                self.structureTypeList = d.Result.Items;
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
                    n.text = $.format('{0}({1})', n.Name, n.Code);
                    n.value = n.Id;
                });
                self.deviceTypeList = d.Result.Items;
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
                    n.text = $.format('{0}({1})', n.Name, n.Code);
                    n.value = n.Id;
                });
                self.parameterTypeList = d.Result.Items;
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
                    n.text = n.Name;
                    n.value = n.Id;
                });
                self.parseRuleList = d.Result.Items;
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
                    n.text = n.Name;
                    n.value = n.Id;
                });
                self.parseTextRuleList = d.Result.Items;
            }
        });
    },
    initControls: function () {
        let self = this;
        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        /*名称信息*/
        $('#NoteName')._textbox({ required: true });
        $('#ReportedCode')._textbox();
        $('#GroupName')._textbox();
        $('#TagName')._textbox();
        $('#GroupSerialNumber')._numberbox({});
        $('#SerialNumber')._numberbox({});
        /*编码信息*/
        $('#StationName')._textbox({ required: true, editable: false });
        $('#MonitoringPointName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                const url = $.format('MonitoringPointSelect.html?excludedId={0}&stationId={1}', $('#MonitoringPointId').textbox('getValue'), $('#StationId').textbox('getValue'));
                $.openPage('选择监测点', url, self.selectMonitoringPoint, null, 1100);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#MonitoringPointId').val('');
                }
            }]
        });
        $('#StructureTypeId')._combobox({ required: true, editable: true, data: self.structureTypeList, panelHeight: 200 });
        $('#StructureNo')._textbox({});
        $('#DeviceTypeId')._combobox({ required: true, editable: true, data: self.deviceTypeList, panelHeight: 200 });
        $('#DeviceNo')._textbox();
        $('#ParameterTypeId')._combobox({ required: true, editable: true, data: self.parameterTypeList, panelHeight: 200 });
        $('#StandardCode')._textbox({ editable: false, prompt: '自动生成', readonly: true });
        /*解析配置*/
        $('#DataTypeName')._combobox({ required: true, editable: false, data: self.dataTypeList, panelHeight: 'auto' });
        $('#DataPrecision')._numberbox();
        $('#Unit')._textbox();
        $('#ChineseUnit')._textbox();
        $('#ParseValueRuleId')._combobox({ editable: false, data: self.parseRuleList, panelHeight: 200 });
        $('#ParseTextRuleId')._combobox({ editable: false, data: self.parseTextRuleList, panelHeight: 200 });
        $('#ParameterOne')._textbox();
        $('#ParameterTwo')._textbox();
        $('#ParameterThree')._textbox();
        $('#ParameterFour')._textbox();
        $('#ParameterFive')._textbox();

        $('#ParameterSix,#ParameterSeven,#ParameterEight,#ParameterNine,#ParameterTen')._textbox();
        /*报警设置*/
        $('#AlarmRuleName')._textbox({ editable: false });
        $('#AlarmRuleName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择报警规则', 'AlarmRuleSelect.html?excludedId=' + $('#Id').val(), self.selectAlarmRule, null, 1100);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#AlarmRuleId').val('');
                }
            }]
        });
        $('#ReferenceUpperLimit')._numberbox({ precision: 4 });
        $('#ReferenceLowerLimit')._numberbox({ precision: 4 });
        /*配置信息*/
        $('#IsEnabledName')._combobox({ required: true, data: self.boolData, panelHeight: 'auto', editable: false });
        $('#IsTopName')._combobox({ required: true, data: self.boolData, panelHeight: 'auto', editable: false });
        $('#IsListName')._combobox({ data: self.boolData, panelHeight: 'auto', editable: false });
        $('#IsHotName')._combobox({ data: self.boolData, panelHeight: 'auto', editable: false });
        $('#IsSystematicName')._combobox({ data: self.boolData, panelHeight: 'auto', editable: false });
        /*Scada信息*/
        $('#ScadaCode')._textbox();
        /*Id*/
        $('#Id')._textbox();
        $('#StationId')._textbox();
        //$('#StructureTypeId')._textbox();
        $('#MonitoringPointId')._textbox();
        //$('#DeviceTypeId')._textbox();
        //$('#ParameterTypeId')._textbox();
        //$('#ParseValueRuleId')._textbox();
        //$('#ParseTextRuleId')._textbox();
        $('#AlarmRuleId')._textbox();
        $('#BusinessCodeOne,#BusinessCodeTwo,#BusinessCodeThree')._textbox();

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $('#reset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });
        $('#save')._linkbutton({
            onClick: function () {
                self.save();
            }
        });
        $.initControls();
    },
    load: function () {
        var self = this;
        if (!self.isUpdated()) {
            $.hidePageLoading();
            let data = $.getPageData();
            if (data) {
                $('#StationId').textbox('setValue', data.StationId);
                $('#StationName').textbox('setValue', data.StationName);
            } else {
                $('#StationId').textbox('setValue', $.request('stationId'));
                $('#StationName').textbox('setValue', decodeURIComponent($.request('stationName')));
            }
            $('#StructureNo').textbox({ value: '000001' });
            $('#DeviceNo').textbox({ value: '01' });
            $('#IsEnabledName,#IsTopName').textbox({ value: '是' });
            $('#IsListName,#IsHotName,#IsSystematicName').textbox({ value: '否' });
            return;
        }
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/BasicSensorParameter/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    self.oldData = d.Result
                    $('#mainForm').form('load', d.Result);
                } else {
                    $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                }
                $.hidePageLoading();
            }
        });
    },
    save: function () {
        if (!$('#mainForm').form('validate')) {
            return;
        }
        let self = this;
        let postData = $('#mainForm').form('get');
        let station = self.getCode(postData.StationName);
        let structure = self.getCode($('#StructureTypeId').combobox('getText'));
        let device = self.getCode($('#DeviceTypeId').combobox('getText'));
        let parameterType = self.getCode($('#ParameterTypeId').combobox('getText'));
        if (!$.isNullOrEmpty(postData.StructureNo) && postData.StructureNo.length > 5) {
            postData.StructureNo = postData.StructureNo.substr(0, 5);
        }
        postData.StandardCode = $.format('{0}{1}{2}{3}{4}{5}', station, structure, postData.StructureNo, device, postData.DeviceNo, parameterType);
        $('#StandardCode').textbox('setValue', postData.StandardCode);
        $.ajax({
            showLoading: true,
            url: self.getSaveUrl(),
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                    self.closeAndCall();
                }
            }
        });
    },
    reset: function () {
        var self = this;
        if ($.isEmptyObject(self.oldData)) {
            $('#mainForm').form('reset');
        } else {
            $('#mainForm').form('reset');
            $('#mainForm').form('load', self.oldData);
        }
    },
    close: function () {
        $.closePage();
    },
    closeAndCall: function () {
        $.closePageAndCallback();
    },
    isUpdated: function () {
        var id = $.request('id');
        if ($.isNullOrEmpty(id)) {
            return false;
        }
        return true;
    },
    getSaveUrl: function () {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/BasicSensorParameter/Update' : '../api/services/common/BasicSensorParameter/Create';
        return saveUrl;
    }, getCode: function (val) {
        let index = val.lastIndexOf('(') + 1;
        return val.substring(index).replace(')', '');
    }, selectAlarmRule: function (data) {
        $('#AlarmRuleName').textbox('setValue', data.AlarmRuleName);
        $('#AlarmRuleId').textbox('setValue', data.Id);
    }, selectMonitoringPoint: function (data) {
        $('#MonitoringPointName').textbox('setValue', data.Name);
        $('#MonitoringPointId').textbox('setValue', data.Id);
    }
};