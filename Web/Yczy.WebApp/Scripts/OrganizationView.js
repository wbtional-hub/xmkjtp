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
            prompt: '',
            editable: false
        });
        $('#ParentName')._textbox({
            prompt: '',
            editable: false
        });

        $('#TypeValue')._combobox({
            prompt: '',
            editable: false,
            readonly: true,
            panelHeight: 100,
            data: [
                { text: '单位', value: 'Unit' },
                { text: '部门', value: 'Department' },
                { text: '岗位', value: 'Position' }
            ],
            icons:[]
        });

        $('#LevelValue')._combobox({
            prompt: '',
            editable: false,
            readonly: true,
            panelHeight: 140,
            data: [
                { text: '一级', value: '1' },
                { text: '二级', value: '2' },
                { text: '三级', value: '3' },
                { text: '四级', value: '4' },
                { text: '五级', value: '5' },
                { text: '六级', value: '6' }
            ],
            icons:[]
        });

        $('#Feature')._textbox({
            prompt: '',
            editable: false
        });

        $('#SerialNumber')._numberbox({
            prompt: '',
            editable: false
        });

        $('#Description')._textbox({
            prompt: '',
            editable: false,
            multiline: true,
            height: 80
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
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
    },
    getPageName() {
        var pageName = '查看组织';
        return pageName;
    }
};