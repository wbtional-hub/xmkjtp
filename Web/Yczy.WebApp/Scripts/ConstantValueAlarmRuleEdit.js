$.pageLoad(function () {
    ConstantValueAlarmRuleEdit.init();
});

var ConstantValueAlarmRuleEdit = {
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
            value:'恒值时长单位为分钟\r\n最小记录数单位为条数'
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

        $('#Duration')._numberbox({ required: true });
        $('#MinRecordNumber')._numberbox({ required: true });
        $('#SerialNumber')._numberbox();
        $('#IsEnabled')._combobox({
            required: true,
            editable: false,
            panelHeight: 67,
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
            url: '../api/services/common/ConstantValueAlarmRule/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.IsEnabled) {
                        d.Result.IsEnabled = 'true';
                    } else {
                        d.Result.IsEnabled = 'false';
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
        var saveUrl = self.isUpdated() ? '../api/services/common/ConstantValueAlarmRule/Update' : '../api/services/common/ConstantValueAlarmRule/Create';
        return saveUrl;
    }
};