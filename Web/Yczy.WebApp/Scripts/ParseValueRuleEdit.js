$.pageLoad(function () {
    ParseValueRuleEdit.init();
});

var ParseValueRuleEdit = {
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

        $('#Name')._textbox({required: true});
        $('#SerialNumber')._numberbox({});
        $('#SourceCode')._textbox({
            required: true,
            multiline: true,
            height: 280
        });
        $('#Remark')._textbox({
            multiline: true,
            height: 80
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
            url: '../api/services/common/ParseValueRule/GetById',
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
        var self = this;
        var postData = $('#mainForm').form('get');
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
        var saveUrl = self.isUpdated() ? '../api/services/common/ParseValueRule/Update' : '../api/services/common/ParseValueRule/Create';
        return saveUrl;
    }
};