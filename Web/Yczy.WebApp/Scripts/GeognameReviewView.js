$.pageLoad(function () {
    GeognameReviewView.init();
});

var GeognameReviewView = {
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
            readonly: true
        });
        $('#CategoryName')._textbox({
            prompt: '',
            readonly: true
        });
        $('#DivisionName')._textbox({
            prompt: '',
            readonly: true
        });
        $('#StandardName')._textbox({
            prompt: '',
            readonly: true
        });

        $('#CongestionLevel,#WaitingLevel,#ConflictLevel')._textbox({
            prompt: '',
            readonly: true
        });
        $('#CongestionSituation,#WaitingSituation,#ConflictSituation')._textbox({
            prompt: '',
            multiline: true,
            height: 80,
            editable: false
        });

        $('#RealName')._textbox({
            prompt: '',
            readonly: true
        });
        $('#PhoneNumber')._textbox({
            prompt: '',
            readonly: true
        });
        $('#WeChatAccount')._textbox({
            prompt: '',
            readonly: true
        });
        $('#WeChatId')._textbox({
            prompt: '',
            readonly: true
        });

        $('#Attachment')._simpleuploader({
            url: '../api/File/PostFile',
            formData: { DataKey: 'GeognameReview.Attachment' },
            multiple: false,
            extensions: 'png,jpg,mp4',
            mimeTypes: 'image/png,image/jpeg,video/mp4',
            editable: false
        });

        $('#LocationWkt')._webmap({ name: 'LocationWkt', value: '', fit: true });
        $('#editLocationWkt')._linkbutton({
            width: 76,
            onClick: function () {
            }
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
            url: '../api/services/common/PublicInquiry/GetGeognameReviewById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    self.oldData = d.Result
                    var data = d.Result;
                    self.wrapData(data);
                    $('#mainForm').form('load', data);
                    $('#Attachment').simpleuploader('loadList', data.Attachment);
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
    wrapData: function (data) {
        if (data.CongestionLevel == 1) {
            data.CongestionLevel = "正常";
        } else if (data.CongestionLevel == 2) {
            data.CongestionLevel = "一般";
        } else if (data.CongestionLevel == 3) {
            data.CongestionLevel = "非常";
        } else {
            data.CongestionLevel = "未知";
        }

        if (data.WaitingLevel == 1) {
            data.WaitingLevel = "正常";
        } else if (data.WaitingLevel == 2) {
            data.WaitingLevel = "等待较久";
        } else if (data.WaitingLevel == 3) {
            data.WaitingLevel = "等待非常久";
        } else {
            data.WaitingLevel = "未知";
        }

        if (data.ConflictLevel == 1) {
            data.ConflictLevel = "正常";
        } else if (data.ConflictLevel == 2) {
            data.ConflictLevel = "严重";
        } else if (data.ConflictLevel == 3) {
            data.ConflictLevel = "非常严重";
        } else {
            data.ConflictLevel = "未知";
        }
        return data;
    }
};