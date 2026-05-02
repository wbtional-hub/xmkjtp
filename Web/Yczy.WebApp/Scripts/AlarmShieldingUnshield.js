$.pageLoad(function () {
    AlarmShieldingUnshield.init();
});

var AlarmShieldingUnshield = {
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

        $('#UnshieldReason')._combobox({
            required: true,
            editable: true,
            prompt: '请选择或输入解除事由',
            panelHeight: 'auto',
            data: [
                { text: '维护调试已完成', value: '维护调试已完成' },
                { text: '比对监测已完成', value: '比对监测已完成' }
            ]
        });
        $('#UnshieldSubmitter')._textbox({ required: true });
        
        var now = moment().format('YYYY-MM-DD HH:mm:ss');
        $('#UnshieldSubmitTime')._datetimebox({ required: true, value: now });

        $('#UnshieldContent')._textbox({
            required: true,
            multiline: true,
            height: 80
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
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
        var id = $.request('id');
        if ($.isNullOrEmpty(id)) {
            $.hidePageLoading();
            return;
        }
        $('#mainForm').form('load', { Id: id });
        $.hidePageLoading();
    },
    save: function () {
        if (!$('#mainForm').form('validate')) {
            return;
        }
        var self = this;
        var postData = $('#mainForm').form('get');

        $.confirm('确认', '确认保存？', function (r) {
            if (r) {
                $.ajax({
                    url: '../api/services/common/AlarmShielding/Update',
                    type: 'POST',
                    data: JSON.stringify(postData),
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Success) {
                            $.show('操作成功');
                            self.closeAndCall();
                        } else {
                            $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                        }
                    },
                    error: function (xhr) {
                        var msg = '未知错误';
                        if (xhr.responseJSON && xhr.responseJSON.Error && xhr.responseJSON.Error.Message) {
                            msg = xhr.responseJSON.Error.Message;
                        } else if (xhr.responseText) {
                            msg = xhr.responseText;
                        }
                        $.alert('错误', msg, 'error');
                    }
                });
            }
        });
    },
    close: function () {
        $.closePage();
    },
    closeAndCall: function () {
        $.closePageAndCallback();
    }
};