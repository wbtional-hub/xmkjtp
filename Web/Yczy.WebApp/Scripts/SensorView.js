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
            height: 80,
            editable: false
        });

        $('#GroupId,#GroupName')._textbox({ editable:false });
        $('#SensorName,#SensorCode')._textbox({ editable: false });
        $('#AlarmRuleName')._textbox({
            prompt: '请选择',
            editable: false,
            icons: [],
            editable: false
        });

         $('#ConstantValueAlarmRuleName')._textbox({
            prompt: '请选择',
            editable: false,
            icons: [],
            editable: false
        });

        $('#AlarmRuleId,#ConstantValueAlarmRuleId')._textbox();
        $('#DataPrecision')._numberbox({editable: false});
        $('#ReferenceUpperLimit,#ReferenceLowerLimit')._numberbox({precision:2,editable: false});
        $('#Unit,#ChineseUnit')._textbox({editable: false});
        $('#EnableAlarm,#IsDisplay')._combobox({
            hasDownArrow: false,
            required: true,
            readonly: true,
            editable: false,
            panelHeight: 67,
            data: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }],
            required: true,
            icons:[]
        });
        $('#SerialNumber')._numberbox({editable: false});
        $('#DataType')._combobox({
            hasDownArrow: false,
            readonly: true,
            editable: false,
            valueField: 'value',
            textField: 'text',
            panelHeight: 99,
            required: true,
            data: [
                { text: '开关量', value: 'switch' }
                , { text: '模拟量', value: 'analog' }
                , { text: '累积量', value: 'cumulative' }
            ],
            icons: []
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
    load: function () {
        var self = this;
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
    }
};