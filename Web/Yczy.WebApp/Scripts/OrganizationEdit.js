$.pageLoad(function () {
    OrganizationEdit.init();
});

var OrganizationEdit = {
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
            prompt: '请输入',
            required: true
        });
        $('#ParentName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择组织', 'OrganizationSelect.html?excludedId=' + $('#Id').val(), self.selectParent, null, 1200, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#ParentId').val('');
                }
            }]
        });

        $('#TypeValue')._combobox({
            required: true,
            editable: false,
            panelHeight: 100,
            data: [
                { text: '单位', value: 'Unit' },
                { text: '部门', value: 'Department' },
                { text: '岗位', value: 'Position' }
            ]
        });

        $('#LevelValue')._combobox({
            editable: false,
            panelHeight: 140,
            data: [
                { text: '一级', value: '1' },
                { text: '二级', value: '2' },
                { text: '三级', value: '3' },
                { text: '四级', value: '4' },
                { text: '五级', value: '5' },
                { text: '六级', value: '6' }
            ]
        });

        $('#Feature')._textbox({
            prompt: '请输入'
        });

        $('#SerialNumber')._numberbox({
            prompt: '请输入'
        });

        $('#Description')._textbox({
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
            url: '../api/services/common/Organization/GetById',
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
        var self = this;
        $.closePage(self.getPageName());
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
        $('#ParentName').textbox('setValue', data.Name);
        $('#ParentId').val(data.Id);
    },
    getPageName() {
        var self = this;
        var pageName = self.isUpdated() ? '编辑组织' : '新建组织';
        return pageName;
    },
    getSaveUrl() {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/Organization/Update' : '../api/services/common/Organization/Create';
        return saveUrl;
    }
};