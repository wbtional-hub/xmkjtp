$.pageLoad(function () {
    AlarmDisposalFilling.init();
});

let AlarmDisposalFilling = {
    oldData: {},
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initControls();
        //self.load();
        $.hidePageLoading();
    },
    initControls: function () {
        let self = this;

        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#Title')._textbox({
            value: '二级超上限报警',
            required: true
        });

        $('#Time')._datetimebox({ value: '2023-11-16 09:15:40' });

        $('#StationName')._textbox({
            value: "同安水质净化厂"
        });
        $('#StationId')._textbox();

        $('#TypeCode')._textbox({
            value: "出水总氮"
        });

        $('#IsDisplay')._textbox({
            value: "10.59 mg/L"
        });
        $('#ckz')._textbox({
            value: "10 mg/L"
        });




        $('#SerialNumber')._numberbox();

        $('#Time')._datetimebox();

        /*到场处置信息 AlarmReason */
        $('#AlarmReason')._combobox({
            prompt: '请选择',
            panelHeight: 'auto',
            data: [
                { text: '电磁阀故障', value: '电磁阀故障' },
                { text: '传感器故障', value: '传感器故障' },
                { text: '加热消解器故障', value: '加热消解器故障' },
                { text: '分光比色系统故障', value: '分光比色系统故障' },
                { text: '计量系统故障', value: '计量系统故障' },
                { text: '蠕动泵故障', value: '蠕动泵故障' },
                { text: '仪表取样系统故障', value: '仪表取样系统故障' },
                { text: '预处理系统故障', value: '预处理系统故障' },
                { text: '设备系统软件故障', value: '设备系统软件故障' },
                { text: '检测系统故障', value: '检测系统故障', selected: true },
                { text: '数采仪故障', value: '数采仪故障' }
            ]
        });

        $('#Measures')._combobox({
            prompt: '请选择',
            panelHeight: 'auto',
            data: [
                { text: '设备零部件更换', value: '设备零部件更换', selected: true },
                { text: '设备更换', value: '设备更换' },
                { text: '设备重启', value: '设备重启' },
                { text: '设备软件系统重置', value: '设备软件系统重置' },
                { text: '设备自控系统重置', value: '设备自控系统重置' }
            ]
        });
        $('#ArrivalTime')._datetimebox({ value: "2023-11-16 09:45:40" });
        $('#AffectedPeriod')._textbox({ value: '09:38到11:38' });

        $('#ArrivalReportingTime')._datetimebox({});
        $('#ArrivalReportingRealname')._textbox({});

        $('#CompletionReportingTime')._datetimebox({});
        $('#ArrivalReportingRealname')._textbox({});
        $('#CompletionReportingRealname')._datetimebox();

        $('#CompletionTime')._datetimebox();

        $('#ArrivalReportingInformation')._textbox({
            multiline: true,
            height: 80,
            value: '关于2023-11-16 09:15:40同安水质净化厂出水总氮二级超上限报警，到场处置时间：2023-11-16 09:45:40，报警原因：检测系统故障，处理措施：设备零部件更换，预计影响时段：09:15到11:15'
        });

        $('#Introduction2')._textbox({
            multiline: true,
            height: 80,
            value: '关于2023-11-16 09:15:40同安水质净化厂出水总氮二级超上限报警，处理结果：已完成，完成处理时间：2023-11-16 10:15:40，处理时长：1 h，造成影响：09:15到11:15在线出水数据超标'
        });

        $('#DisposalResult')._combobox({
            prompt: '请选择',
            panelHeight: 'auto',
            data: [
                { text: '已完成', value: '已完成', selected: true },
                { text: '未完成', value: '未完成' }
            ]
        });


        $('#Impact')._textbox({
            value: '09:15到11:15在线出水数据超标'
        });

        $('#EndDisposalDuration')._numberbox({ value: '8.23', precision: 2 });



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
                    if (d.Result != null && d.Result.IsDisplay) {
                        d.Result.IsDisplay = 'True';
                    } else if (d.Result != null && !d.Result.IsDisplay) {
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