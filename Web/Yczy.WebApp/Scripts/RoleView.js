$.pageLoad(function () {
    RoleView.init();
});

var RoleView = {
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
            required: true,
            editable: false
        });
        $('#Code')._textbox({
            required: true,
            editable: false
        });
        $('#Description')._textbox({
            editable: false,
            multiline: true,
            height: 80
        });
        $('#IsDefault,#IsStatic,#IsPublic').combobox({
            required: true,
            editable: false,
            readonly: true,
            data: [
                { text: '是', value: "true" },
                { text: '否', value: "false" }
            ],
            icons:[],
            panelHeight: 70,
            hasDownArrow: false
        });
        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $.initControls();
    },
    load: function () {
        var self = this;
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
    close: function () {
        $.closePage();
    }
};