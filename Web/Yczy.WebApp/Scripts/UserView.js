$.pageLoad(function () {
    UserEdit.init();
});

var UserEdit = {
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

        $('#UserName')._textbox({
            prompt: '',
            editable: false

        });
        $('#RealName')._textbox({
            prompt: '',
            editable: false
        });

        $('#OrganizationName')._textbox({
            prompt: '',
            editable: false
        });
        $('#PhoneNumber').numberbox({
            prompt: '',
            editable: false
        });
        $('#Email')._textbox({
            prompt: '',
            editable: false
        });
        $('#LockoutEnabled').combobox({
            prompt: '',
            readonly: true,
            data: [
                { text: '是', value: true },
                { text: '否', value: false }
            ],
            panelHeight: 70,
            icons: [],
            hasDownArrow: false
        });
        $('#LockoutEnd').datetimebox({
            prompt: '',
            readonly: true,
            icons: [],
            hasDownArrow: false
        });
        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });

        var roleList = [];
        
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/Role/GetListByUserId',
            type: 'GET',
            data: self.getQueryData(),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    roleList = data.Result.Items;
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
        
        $('#RoleList')._datalist({
            height:200,
            checkbox: true,
            selectOnCheck: false,
            textField: 'Name',
            valueField:'Code',
            onBeforeSelect: function () { return false; },
            data: roleList,
            onLoadSuccess: function (data) {
                $.each(data.rows, function (i, n) {
                    var rowIndex = $('#RoleList').datalist('getRowIndex', n);
                    if (rowIndex > -1) {
                        $('#RoleList').datalist('checkRow',rowIndex);
                    }
                });
            }
        });

        $.initControls();
    },
    load: function () {
        var self = this;
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/User/GetById',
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
    getQueryData: function () {
        var data = { UserId: $.request('id') };
        return data;
    },
    close: function () {
        $.closePage();
    }
};