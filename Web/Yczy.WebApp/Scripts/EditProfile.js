$.pageLoad(function () {
    EditProfile.init();
});

var EditProfile = {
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

        $('#RealName')._textbox({
            required: true
        });
        $('#PhoneNumber')._numberbox({
            required: true
        });
        $('#Email')._textbox({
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
        $.ajax({
            showLoading: false,
            url: '../api/services/common/user/GetCurrentUser',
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
        var self = this;
        var postData = $('#mainForm').form('get');

        $.ajax({
            url: '../api/services/common/user/UpdateCurrentUser',
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                    self.closeAndCall();
                } else {

                }
            },
            error: function (xhr, res) {
                var ret = $.parseJSON(xhr.responseText);
                if (ret && ret.Error && ret.Error.Details) {
                    $.alert('警告', ret.Error.Details, 'warning');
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
        var self = this;
        $.closePageAndCallback();
    }
};