$.pageLoad(function () {
    RoleEdit.init();
});

var RoleEdit = {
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

        $('#Name')._textbox({
            required: true
        });
        $('#Code')._textbox({
            required: true
        });
 
        $('#Description')._textbox({
            multiline: true,
            height: 80
        });

        $('#IsDefault,#IsStatic,#IsPublic').combobox({
            required: true,
            editable: false,
            data: [
                { text: '是', value: "true" },
                { text: '否', value: "false" }
            ],
            panelHeight: 70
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
            url: '../api/services/common/Role/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    d.Result.IsDefault? d.Result.IsDefault = 'true' : d.Result.IsDefault = 'false';
                    d.Result.IsStatic ? d.Result.IsStatic = 'true' : d.Result.IsStatic = 'false';
                    d.Result.IsPublic? d.Result.IsPublic = 'true' : d.Result.IsPublic = 'false';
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
        postData.IsDefault = postData.IsDefault == 'true';
        postData.IsStatic = postData.IsStatic == 'true';
        postData.IsPublic = postData.IsPublic == 'true';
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
        var self = this;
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
    selectParent: function (data) {
        $('#OrganizationName').textbox('setValue', data.Name);
        $('#OrganizationId').val(data.Id);
    },
    getSaveUrl: function () {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/Role/Update' : '../api/services/common/Role/Create';
        return saveUrl;
    }
};