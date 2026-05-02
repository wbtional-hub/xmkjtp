$.pageLoad(function () {
    CallbackCreate.init();
});

var CallbackCreate = {
    oldData: {},
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {

        var self = this;
        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#Reason')._textbox({
            required: true,
            value: '问题未解决，请及时处理',
            multiline: true,
            height: 80
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });

        $('#save')._linkbutton({
            onClick: function () {
                self.save();
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
    },
    save: function () {
        if (!$('#mainForm').form('validate')) {
            return;
        }
        var postData = $('#mainForm').form('get');
        postData.Id = $.request('id');
        $.ajax({
            showLoading: true,
            url: '../api/services/common/Workorder/Callback',
            data: JSON.stringify(postData),
            type: 'POST',
            contentType:'application/json',
            success: function (d) {
                if (d.Success && d.Result) {
                    $.show('操作成功');
                    $.closePageAndCallback();
                }
            }
        });
    },
    getPageName() {
        var pageName = '打回工单';
        return pageName;
    }
};