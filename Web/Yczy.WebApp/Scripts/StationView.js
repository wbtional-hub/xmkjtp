$.pageLoad(function () {
    StationView.init();
});

let StationView = {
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
            required: true,
            readonly: true
        });

        $('#DivisionId')._combobox({
            editable: false,
            readonly: true,
            panelHeight: 200,
            icons: [],
            hasDownArrow:false,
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
            readonly: true,
            panelHeight: 60,
            required: true,
            icons: [],
            hasDownArrow:false,
            data: [
                { text: '是', value: 'True' },
                { text: '否', value: 'False' }
            ]
        });

        $('#Longitude')._numberbox({ precision: 7, min: 0, max: 180,readonly: true });

        $('#Latitude')._numberbox({ precision: 7, min: 0, max: 90,readonly: true });

        $('#Address')._textbox({readonly: true});

        $('#Introduction')._textbox({
            readonly: true,
            multiline: true,
            height: 80
        });

        $('#ContactOne,#ContactOnePhone')._textbox({readonly: true});

        $('#ContactTwo,#ContactTwoPhone')._textbox({readonly: true});

        $('#SerialNumber')._numberbox({readonly: true});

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
    close: function () {
        $.closePage();
    }
};