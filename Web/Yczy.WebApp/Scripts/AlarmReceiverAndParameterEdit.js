$.pageLoad(function () {
    AlarmReceiverAndParameterEdit.init();
});

let AlarmReceiverAndParameterEdit = {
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

        $('#Id,#AlarmReceiverId,#ParameterId')._textbox();

        $('#RealName')._textbox({
            prompt: '请选择',
            editable: false,
            required: true,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择报警接收人', 'AlarmReceiverSelect.html?excludedId=' + $('#AlarmReceiverId').val(), self.selectAlarmReceiver, null, 1100, 600);
            }
        });
        $('#StationName')._textbox({ required: true, editable: false, prompt: '自动生成' });
        $('#StructureTypeName')._textbox({ required: true, editable: false, prompt: '自动生成' });
        $('#NoteName')._textbox({
            prompt: '请选择',
            editable: false,
            required: true,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择位号', 'SensorParameterSelect.html?excludedId=' + $('#ParameterId').val(), self.selectParameter, null, 1100, 600);
            }
        });

        $('#ReceiveLevelOneAlarm,#ReceiveLevelTwoAlarm,#ReceiveLevelThreeAlarm')._combobox({
            required: true,
            editable: false,
            panelHeight: 67,
            value:'false',
            data: [{ text: '是', value: 'true' }, { text: '否', value: 'false' }],
            required: true,
            icons: []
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
            url: '../api/services/common/AlarmReceiverAndParameter/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.ReceiveLevelOneAlarm) {
                        d.Result.ReceiveLevelOneAlarm = 'true';
                    } else {
                        d.Result.ReceiveLevelOneAlarm = 'false';
                    }
                    if (d.Result.ReceiveLevelTwoAlarm) {
                        d.Result.ReceiveLevelTwoAlarm = 'true';
                    } else {
                        d.Result.ReceiveLevelTwoAlarm = 'false';
                    }
                    if (d.Result.ReceiveLevelThreeAlarm) {
                        d.Result.ReceiveLevelThreeAlarm = 'true';
                    } else {
                        d.Result.ReceiveLevelThreeAlarm = 'false';
                    }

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
        var saveUrl = self.isUpdated() ? '../api/services/common/AlarmReceiverAndParameter/Update' : '../api/services/common/AlarmReceiverAndParameter/Create';
        return saveUrl;
    },
    selectAlarmReceiver: function (row) {
        $('#AlarmReceiverId').textbox('setValue',row.Id);
        $('#RealName').textbox('setValue',row.RealName);
    },
    selectParameter: function (row) {
        $('#ParameterId').textbox('setValue', row.Id);
        $('#StationName').textbox('setValue', row.StationName);
        $('#StructureTypeName').textbox('setValue', row.StructureTypeName);
        $('#NoteName').textbox('setValue', row.NoteName);
    }
};