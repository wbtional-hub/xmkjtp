$.pageLoad(function () {
    SensorEdit.init();
});

var SensorEdit = {
    oldData: {},
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;
        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#Description')._textbox({
            multiline: true,
            height: 80
        });

        $('#GroupId,#GroupName')._textbox({ editable:false,required: true });
        $('#SensorName,#SensorCode')._textbox({ required: true });
        $('#AlarmRuleName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择阈值报警规则', 'AlarmRuleSelect.html?excludedId=' + $('#AlarmRuleId').textbox('getValue'), self.selectParent, null, 1160, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#AlarmRuleId').textbox('clear');
                }
            }]
        });

         $('#ConstantValueAlarmRuleName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择恒值报警规则', 'ConstantValueAlarmRuleSelect.html?excludedId=' + $('#ConstantValueAlarmRuleId').textbox('getValue'), self.selectParent2, null, 1160, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#ConstantValueAlarmRuleId').textbox('clear');
                }
            }]
        });

        $('#AlarmRuleId,#ConstantValueAlarmRuleId')._textbox();
        $('#DataPrecision')._numberbox();
        $('#ReferenceUpperLimit,#ReferenceLowerLimit')._numberbox({precision:2});
        $('#Unit,#ChineseUnit')._textbox();
        $('#EnableAlarm,#IsDisplay')._combobox({
            required: true,
            editable: false,
            panelHeight: 67,
            data: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }],
            required: true
        });
        $('#SerialNumber')._numberbox();
        $('#DataType')._combobox({
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 99,
            required: true,
            data: [
                { text: '开关量', value: 'switch' }
                , { text: '模拟量', value: 'analog' }
                , { text: '累积量', value: 'cumulative' }
            ]
        });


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
    selectParent: function (data) {
        $('#AlarmRuleName').textbox('setValue', data.AlarmRuleName);
        $('#AlarmRuleId').textbox('setValue', data.Id);
    },
    selectParent2: function (data) {
        $('#ConstantValueAlarmRuleName').textbox('setValue', data.AlarmRuleName);
        $('#ConstantValueAlarmRuleId').textbox('setValue', data.Id);
    },
    load: function () {
        var self = this;
        if (!self.isUpdated()) {
            $.hidePageLoading();
            var row = $.getPageData();
            if (row) {
                $('#GroupName').textbox('setValue',row.GroupName);
                $('#GroupId').textbox('setValue',row.Id);
            }
            return;
        }
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/Sensor/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.IsDisplay) {
                        d.Result.IsDisplay = 'true';
                    } else {
                        d.Result.IsDisplay = 'false';
                    }
                    if (d.Result.EnableAlarm) {
                        d.Result.EnableAlarm = 'true';
                    } else {
                        d.Result.EnableAlarm = 'false';
                    }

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
        var self = this;
        var postData = $('#mainForm').form('get');

        $.ajax({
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
    getSaveUrl() {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/Sensor/Update' : '../api/services/common/Sensor/Create';
        return saveUrl;
    }
};