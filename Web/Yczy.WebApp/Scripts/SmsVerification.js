$.pageLoad(function () {
    SmsVerification.init();
});

var SmsVerification = {
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;

        $('#panel')._panel({
            fit: true,
            border: false,
            footer: '#footer'
        });

        $('#SmsReceiver')._combobox({ icons: [], textField: 'Name', valueField: 'Id', editable: false, panelHeight: 'auto' });

        $('#btnSendSms')._linkbutton({
            onClick: function () {
                self.sendSms();
            }
        });

        $('#Code')._numberbox({});

        $('#btnSubmit')._linkbutton({
            //disabled: true,
            onClick: function () {
                self.submitCode();
            }
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    load: function () {
        $.ajax({
            showLoading: false,
            url: '../api/services/common/remoteControl/GetSmsReceiver',
            type: 'GET',
            success: function (d) {
                let ret = [];
                $.each(d.Result, function (i, m) {
                    let newPhone = m.Phone.substr(0, 3) + '****' + m.Phone.substr(7);
                    m.Name = $.format('{0}({1})', m.Name, newPhone);
                    if (i == 0) {
                        m.selected = true;
                    }
                });
                $('#SmsReceiver').combobox('loadData', d.Result);
            }
        });
    },
    close: function () {
        $.closePage();
    },
    sendSms: function () {
        $('#msg').text('');
        let smsReceiverId = $('#SmsReceiver').combobox('getValue');
        let cid = $.cookie('cid');
        $.ajax({
            showLoading: true,
            url: '../api/services/common/remoteControl/SendVerificationCode',
            type: 'GET',
            data: { cid: cid, smsReceiverId: smsReceiverId },
            success: function (d) {
                if (d.Result.Success) {
                    $('#msg').css('color', 'green').text('已成功发送验证码');
                    $('#btnSubmit').linkbutton('enable');
                }
            }
        });
    },
    submitCode: function () {
        $('#msg').text('');
        let code = $('#Code').numberbox('getValue');
        if ($.isNullOrEmpty(code)) {
            $('#msg').css('color', 'red').text('请输入短信验证码');
            return;
        }
        let cid = $.cookie('cid');
        $.ajax({
            showLoading: true,
            url: '../api/services/common/remoteControl/UseVerificationCode',
            type: 'GET',
            data: { cid: cid, code: code },
            success: function (d) {
                if (d.Result.Success) {
                    $.closePageAndCallback(true);
                } else {
                    $('#msg').css('color', 'red').text(d.Result.Message);
                }
            }
        });
    }
};
