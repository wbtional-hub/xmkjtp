$.pageLoad(function () {
    AlarmRuleEdit.init();
});

var AlarmRuleEdit = {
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

        $('#Remark')._textbox({
            multiline: true,
            height: 80,
            editable: false,
            value: '一级报警(特别严重)>二级报警(严重)>三级报警(较重)\r\n下面是PH设置示例，报警级别越高，上限值越大，下限值越小\r\n一级报警上限：11，二级报警上限：10，三级报警上限：9\r\n一级报警下限：4，二级报警下限：5，三级报警下限：6'
        });

        $('#AlarmRuleName')._textbox({ required: true });

        $('#AlarmType')._combobox({
            required: true,
            editable: false,
            panelHeight: 100,
            data: [
                { text: '手机短信', value: 'Sms' },
                { text: '微信', value: 'WeChat' },
                { text: '手机短信和微信', value: 'SmsAndWeChat' }
            ]
        });
        $('#LimitType')._combobox({
            required: true,
            editable: false,
            panelHeight: 100,
            data: [
                { text: '上限', value: 'UpperLimit' },
                { text: '下限', value: 'LowerLimit' },
                { text: '上下限', value: 'UpperAndLowerLimits' }
            ]
        });
        $('#LevelOneUpperLimit,#LevelTwoUpperLimit,#LevelThreeUpperLimit,#LevelThreeLowerLimit,#LevelTwoLowerLimit,#LevelOneLowerLimit')._numberbox({ precision: 2 });

        $('#NotificationIntervalMinutes')._numberbox({ required: true, min: 0, max: 9999 });
        $('#SerialNumber')._numberbox();
        $('#IsEnabled')._combobox({
            required: true,
            editable: false,
            panelHeight: 'auto',
            data: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }],
            required: true
        });
        $('#EnableAlarmProcess')._combobox({
            required: true,
            editable: false,
            panelHeight: 'auto',
            data: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }],
            required: true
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
        if (!self.isUpdated()) {
            $.hidePageLoading();
            return;
        }
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmRule/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.IsEnabled) {
                        d.Result.IsEnabled = 'true';
                    } else {
                        d.Result.IsEnabled = 'false';
                    }
                    if (d.Result.EnableAlarmProcess) {
                        d.Result.EnableAlarmProcess = 'true';
                    } else {
                        d.Result.EnableAlarmProcess = 'false';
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
        var saveUrl = self.isUpdated() ? '../api/services/common/AlarmRule/Update' : '../api/services/common/AlarmRule/Create';
        return saveUrl;
    }
};