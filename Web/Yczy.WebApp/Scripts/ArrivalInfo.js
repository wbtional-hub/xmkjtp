$.pageLoad(function () {
    ArrivalInfo.init();
});

let ArrivalInfo = {
    oldData: {},
    smsConetentTemplate: '正在处理{0}在{1}发生{2}的{3}级报警，报警原因：{4}，处理措施：{5}，预计影响时段：{6}，到达现场时间：{7}',
    initialized: false,
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        let self = this;

        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#Title')._textbox({ editable: false });
        $('#Time')._textbox({ editable: false });
        $('#StationName')._textbox({ editable: false });
        $('#ParameterName')._textbox({ editable: false });
        $('#ParameterValue')._textbox({ editable: false });
        $('#ReferenceValue')._textbox({ editable: false });

        /*到场处置信息*/
        $('#AlarmReason')._combobox({
            required: true,
            prompt: '请选择',
            panelHeight: 'auto',
            onChange: function () {
                self.changeSmsContent();
            },
            data: [
                { text: '零配件故障', value: '零配件故障' },
                { text: '预处理系统故障', value: '预处理系统故障' },
                { text: '分析系统故障', value: '分析系统故障' },
                { text: '计量系统故障', value: '计量系统故障' },
                { text: '数采仪系统故障', value: '数采仪系统故障' },
                { text: '取样试剂系统故障', value: '取样试剂系统故障' }
            ]
        });
        $('#Measures')._combobox({
            required: true,
            prompt: '请选择',
            panelHeight: 'auto',
            data: [
                { text: '更换零配件', value: '更换零配件' },
                { text: '调试、恢复预处理系统', value: '调试、恢复预处理系统' },
                { text: '调试、恢复分析系统', value: '调试、恢复分析系统' },
                { text: '调试、恢复计量系统', value: '调试、恢复计量系统' },
                { text: '重启、调试、恢复数采仪系统', value: '重启、调试、恢复数采仪系统' },
                { text: '调试、恢复试剂取样系统', value: '调试、恢复试剂取样系统' }
            ],
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#AffectedPeriod')._textbox({
            prompt: '00:00到24:00',
            required: true,
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#ArrivalTime')._datetimebox({
            required: true,
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#ProcessingSubmitter')._textbox({ required: true });
        $('#SmsContent')._textbox({
            prompt: '自动生成',
            editable: false,
            multiline: true,
            height: 80,
            value: ''
        });
        $('#ProcessingNotificatioStatus')._textbox({ editable: false });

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
        $('#saveAndSend')._linkbutton({
            onClick: function () {
                self.saveAndSend();
            }
        });
        $.initControls();
        self.initialized = true;
    },
    load: function () {
        var self = this;
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmProcess/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.ParameterValue != null) {
                        d.Result.ParameterValue = d.Result.ParameterValue + ' ' + d.Result.ParameterUnit;
                    }
                    if (d.Result.ReferenceValue != null) {
                        d.Result.ReferenceValue = d.Result.ReferenceValue + ' ' + d.Result.ParameterUnit;
                    }
                    self.oldData = d.Result;
                    $('#mainForm').form('load', d.Result);
                } else {
                    $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                }
                $.hidePageLoading();
            }
        });
    },
    saveAndSend: function () {
        var self = this;
        if (!$('#mainForm').form('validate')) {
            return;
        }
        $.confirm('确认', '确认要保存并发送短信吗？', function (r) {
            if (r) {
                var postData = $('#mainForm').form('get');
                postData.SendSms = true;
                $.ajax({
                    url: '../api/services/common/AlarmProcess/Processing',
                    type: 'POST',
                    data: JSON.stringify(postData),
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Result.Success) {
                            $.show('操作成功');
                            self.closeAndCall();
                        } else {
                            $.alert('警告', d.Result.Message || '错误', 'warning');
                        }
                    }
                });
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
    changeSmsContent: function () {
        const self = this;
        if (!self.initialized) {
            return;
        }
        var text = $.format(self.smsConetentTemplate
            , self.oldData.StationName
            , self.getTime(self.oldData.Time)
            , self.oldData.ParameterName
            , self.getAlarmLevelText(self.oldData.AlarmLevel)
            , $('#AlarmReason').combobox('getValue')
            , $('#Measures').combobox('getValue')
            , $('#AffectedPeriod').textbox('getValue')
            , self.getTime($('#ArrivalTime').datetimebox('getValue'))
        );
        $('#SmsContent').textbox('setValue', text);
    },
    getAlarmLevelText: function (alarmLevel) {
        let ret;
        switch (alarmLevel) {
            case 1: ret = "一"; break;
            case 2: ret = "二"; break;
            case 3: ret = "三"; break;
            default: ret = string.Empty; break;
        }
        return ret;
    },
    getHour: function (stattTime, endTime) {
        const date1 = moment(stattTime);
        const date2 = moment(endTime);
        const date3 = date2.diff(date1, 'minute');
    },getTime: function (val) {
        if (val != null && val.length > 16) {
            return val.substring(0, 16)
        }
        return val
    }
};