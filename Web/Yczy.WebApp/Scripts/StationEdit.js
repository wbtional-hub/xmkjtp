$.pageLoad(function () {
    StationEdit.init();
});

let StationEdit = {
    oldData: {},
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


        $('#StationName,#StationCode')._textbox({
            required: true
        });

        $('#DivisionId')._combobox({
            editable: false,
            panelHeight: 200,
            data: [
                { text: '厦门市', value: '1' },
                { text: '思明区', value: '2' },
                { text: '湖里区', value: '3' },
                { text: '海沧区', value: '5' },
                { text: '集美区', value: '4' },
                { text: '同安区', value: '6' },
                { text: '翔安区', value: '7' }
            ],
            required: true
        });

        $('#IsDisplay')._combobox({
            editable: false,
            panelHeight: 60,
            required: true,
            data: [
                { text: '是', value: 'True' },
                { text: '否', value: 'False' }
            ]
        });

        $('#Longitude')._numberbox({ precision: 7, min: 0, max: 180 });

        $('#Latitude')._numberbox({ precision: 7, min: 0, max: 90 });

        $('#Address')._textbox();

        $('#Introduction')._textbox({
            multiline: true,
            height: 80
        });

        $('#ContactOne,#ContactOnePhone')._textbox();

        $('#ContactTwo,#ContactTwoPhone')._textbox();

        $('#SerialNumber')._numberbox();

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
            url: '../api/services/common/station/GetById',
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
        var saveUrl = self.isUpdated() ? '../api/services/common/station/Update' : '../api/services/common/station/Create';
        return saveUrl;
    }
};