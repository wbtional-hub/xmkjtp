$.pageLoad(function () {
    AlarmProcessView.init();
});

let AlarmProcessView = {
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
        $('#Title')._textbox({ editable: false });
        $('#Time')._textbox({ editable: false });
        $('#StationName')._textbox({ editable: false });
        $('#ParameterName')._textbox({ editable: false });
        $('#ParameterValue')._textbox({ editable: false });
        $('#ReferenceValue')._textbox({ editable: false });
        $('#AlarmReason')._textbox({ editable: false });

        $('#Measures')._textbox({ editable: false });
        $('#ArrivalTime')._textbox({ editable: false });
        $('#AffectedPeriod')._textbox({ editable: false });
        $('#ProcessingSubmittedTime')._textbox({ editable: false });
        $('#ProcessingSubmitter')._textbox({ editable: false });
        $('#ProcessingSmsContent')._textbox({
            editable: false,
            multiline: true,
            height: 80
        });
        $('#ProcessedResult')._textbox({ editable: false });

        $('#ProcessedTime')._textbox({ editable: false });
        $('#Effect')._textbox({ editable: false });
        $('#ProcessedSubmittedTime')._textbox({ editable: false });
        $('#ProcessedSubmitter')._textbox({ editable: false });
        $('#ProcessedSmsContent')._textbox({
            editable: false,
            multiline: true,
            height: 80
        });
        $('#ProcessingNotificatioStatus')._textbox({ editable: false });
        $('#ProcessedNotificatioStatus')._textbox({ editable: false });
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
            url: '../api/services/common/AlarmProcess/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    if (d.Result.ParameterValue != null) {
                        d.Result.ParameterValue = d.Result.ParameterValue + ' ' + d.Result.ParameterUnit;
                    }
                    if (d.Result.ReferenceValue != null) {
                        d.Result.ReferenceValue = d.Result.ReferenceValue + ' ' + d.Result.ParameterUnit;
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
    close: function () {
        $.closePage();
    },
    closeAndCall: function () {
        $.closePageAndCallback();
    }
};