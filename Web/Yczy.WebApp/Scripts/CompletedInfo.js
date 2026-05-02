$.pageLoad(function () {
    CompletedInfo.init();
});

let CompletedInfo = {
    oldData: {},
    smsConetentTemplate: '已处理{0}在{1}发生{2}的{3}级报警，处理进度：{4}，处理结果：{7}，完成处理时间：{5}，处理时长：{6}',
    initialized: false,
    init: function () {
        let self = this;
        self.initControls();
        self.load();
        $.hidePageLoading();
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

        $('#ProcessedResult')._combobox({
            required: true,
            editable: false,
            prompt: '请选择',
            panelHeight: 'auto',
            data: [
                { text: '已完成', value: '已完成', selected: true },
                { text: '未完成', value: '未完成' }
            ],
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#Effect')._textbox({
            required: true,
            prompt: '出水XX数据已恢复到XXmg/L',
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#ProcessedTime')._datetimebox({
            required: true,
            onChange: function () {
                self.changeSmsContent();
            }
        });
        $('#ProcessedSubmitter')._textbox({
            required: true,
        });
        $('#SmsContent')._textbox({
            prompt: '自动生成',
            editable: false,
            multiline: true,
            height: 80,
            value: ''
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
                    url: '../api/services/common/AlarmProcess/Processed',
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
        let pt = $('#ProcessedTime').datetimebox('getValue');
        //已处理{0}在{1}发生{2}的{3}报警，处理结果：{4}，完成处理时间：{5}，处理时长：{6}小时，造成影响：{7}
        var text = $.format(self.smsConetentTemplate
            , self.oldData.StationName
            , self.getTime(self.oldData.Time)
            , self.oldData.ParameterName
            , self.getAlarmLevelText(self.oldData.AlarmLevel)
            , $('#ProcessedResult').combobox('getValue')
            , self.getTime(pt)
            , self.getDuration(self.oldData.Time, pt)
            , $('#Effect').textbox('getValue')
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
    getDuration: function (startTime, endTime) {
        if ($.isNullOrEmpty(startTime) || $.isNullOrEmpty(endTime)) {
            return '';
        }
        const date1 = moment(startTime);
        const date2 = moment(endTime);
        const totalSecondNum = date2.diff(date1, 'second');
        const dayNum = Math.floor(totalSecondNum / 86400);//秒->天
        const hourNum = Math.floor((totalSecondNum % 86400) / 3600);//余数秒->小时
        const minuteNum = Math.floor(((totalSecondNum % 86400) % 3600) / 60); //余数秒->分钟
        const secondNum = Math.floor(((totalSecondNum % 86400) % 3600) % 60); //余数秒
        const list = [];
        if (dayNum > 0) {
            list.push($.format('{0}天', dayNum))
        }
        if (hourNum > 0) {
            list.push($.format('{0}小时', hourNum))
        }
        if (minuteNum > 0) {
            list.push($.format('{0}分钟', minuteNum))
        } else if (minuteNum == 0 && list.length == 0) {
            list.push('0分钟');
        }
        return list.join('');
    },
    getTime: function (val) {
        if (val != null && val.length > 16) {
            return val.substring(0, 16)
        }
        return val
    }
};