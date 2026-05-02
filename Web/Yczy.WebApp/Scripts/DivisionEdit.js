$.pageLoad(function () {
    DivisionEdit.init();
});

var DivisionEdit = {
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
        $('#DivisionCode')._numberbox({
            prompt: '请输入，例如：230606',
            required: true
        });
        $('#DivisionName')._textbox({
            prompt: '请输入，例如：大同区',
            required: true
        });
        $('#DivisionFullName')._textbox({
            prompt: '请输入，例如：黑龙江省\\大庆市\\大同区',
            required: true
        });
        $('#ParentDivisionCode')._numberbox({
            prompt: '请输入，例如：2306',
            required: true
        });
        $('#LevelNumber')._combobox({
            editable: false,
            panelHeight: 100,
            prompt: '请选择，例如：区县级',
            data: [{ text: '市级', value: '2' }, { text: '区县级', value: '3' }, { text: '乡镇级', value: '4' }],
            required: true
        });
        $('#Station')._textbox({ prompt: '请输入，例如：118.458458,24.742554' });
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
            url: '../api/services/common/division/GetById',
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
        var self = this;
        $.closePage(self.getPageName());
    },
    closeAndCall: function () {
        var self = this;
        $.closePageAndCallback();
    },
    isUpdated: function () {
        var id = $.request('id');
        if ($.isNullOrEmpty(id)) {
            return false;
        }
        return true;
    },
    getPageName() {
        var self = this;
        var pageName = self.isUpdated() ? '编辑行政区划' : '新建行政区划';
        return pageName;
    },
    getSaveUrl() {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/division/Update' : '../api/services/common/division/Create';
        return saveUrl;
    }
};