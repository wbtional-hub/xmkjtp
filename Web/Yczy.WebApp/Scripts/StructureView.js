$.pageLoad(function () {
    StructureEdit.init();
});

let StructureEdit = {
    oldData: {},
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        let self = this;

        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#GroupName,#GroupCode')._textbox({
            readonly: true,
            prompt:''
        });

        $('#StationName')._textbox({
            readonly: true,
            prompt:''
        });
        $('#StationId')._textbox({
            readonly: true,
            prompt:''
        });

        $('#TypeCode')._combobox({
            readonly: true,
            prompt:'',
            panelHeight: 66,
            data: self.typeData,
            required: true,
            hasDownArrow: false,
            icons:[]
        });

        $('#IsDisplay')._combobox({
            readonly: true,
            panelHeight: 60,
            required: true,
            prompt: '',
            hasDownArrow: false,
            icons:[],
            data: [
                { text: '是', value: 'True' },
                { text: '否', value: 'False' }
            ]
        });

        $('#Introduction')._textbox({
            readonly: true,
            multiline: true,
            height: 80,
            prompt:''
        });

        $('#SerialNumber')._numberbox({readonly: true,prompt:''});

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
            url: '../api/services/common/GroupInfo/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result!=null && d.Result.IsDisplay) {
                        d.Result.IsDisplay = 'True';
                    } else if (d.Result!=null && !d.Result.IsDisplay) {
                        d.Result.IsDisplay = 'False';
                    }
                    self.oldData = d.Result;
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
    getSaveUrl() {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/GroupInfo/Update' : '../api/services/common/GroupInfo/Create';
        return saveUrl;
    }
};