$.pageLoad(function () {
    AlarmShieldingView.init();
});

var AlarmShieldingView = {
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

        $('#StationName')._textbox({ readonly: true });
        $('#Status')._textbox({ readonly: true });
        $('#ShieldingReason')._textbox({ readonly: true });
        $('#ShieldingSubmitter')._textbox({ readonly: true });
        $('#ShieldingSubmitTime')._textbox({ readonly: true });
        $('#ShieldingStartTime')._textbox({ readonly: true });
        $('#ShieldingEndTime')._textbox({ readonly: true });
        $('#Indicators')._textbox({ readonly: true });
        
        $('#ShieldingContent')._textbox({
            readonly: true,
            multiline: true,
            height: 80
        });

        $('#UnshieldReason')._textbox({ readonly: true });
        $('#UnshieldSubmitter')._textbox({ readonly: true });
        $('#UnshieldSubmitTime')._textbox({ readonly: true });
        
        $('#UnshieldContent')._textbox({
            readonly: true,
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
        let self = this;
        var id = $.request('id');
        if ($.isNullOrEmpty(id)) {
            $.hidePageLoading();
            return;
        }
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmShielding/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    var r = d.Result;
                    
                    // 聚合指标
                    var arr = [];
                    if (r.HasCod) arr.push('COD');
                    if (r.HasNh3n) arr.push('氨氮');
                    if (r.HasTp) arr.push('总磷');
                    if (r.HasTn) arr.push('总氮');
                    if (r.HasPh) arr.push('PH');
                    r.Indicators = arr.length ? arr.join('，') : '-';
                    r.ShieldingStartTime = self.timeFormatter(r.ShieldingStartTime);
                    r.ShieldingEndTime = self.timeFormatter(r.ShieldingEndTime);
                    r.ShieldingSubmitTime = self.timeFormatter(r.ShieldingSubmitTime);
                    r.UnshieldSubmitTime = self.timeFormatter(r.UnshieldSubmitTime);
                    
                    $('#mainForm').form('load', r);
                } else {
                    $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                }
                $.hidePageLoading();
            }
        });
    },
    timeFormatter: function (value) {
        if (!value) return value;
        return moment(value).format('YYYY-MM-DD HH:mm');
    },
    close: function () {
        $.closePage();
    }
};