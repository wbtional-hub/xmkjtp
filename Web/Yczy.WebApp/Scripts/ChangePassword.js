$.pageLoad(function () {
    UserEdit.init();
});

var UserEdit = {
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

        $('#OldPassword')._passwordbox({
            prompt: '请输入',
            required: true
        });

        $('#NewPassword')._passwordbox({
            prompt: '请输入',
            required: true,
            validType: {
                reg: [/(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z]).{8,30}/g, '密码须包含大小写字母和数字，8到30个字符'],
                notEqualTo: ['#OldPassword', '新密码和旧密码不能相同']
            }
        });

        $('#RepeatedPassword')._passwordbox({
            prompt: '请输入',
            required: true,
            validType: {
                reg: [/(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z]).{8,30}/g, '密码须包含大小写字母和数字，8到30个字符'],
                equalTo: ['#NewPassword', '两次输入的新密码不一致']
            }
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
        var id = $.request('id');
        $('#Id').val(id);
        $.hidePageLoading();
    },
    save: function () {
        if (!$('#mainForm').form('validate')) {
            return;
        }
        var self = this;
        var postData = $('#mainForm').form('get');
        postData.OldPassword = self.encrypt(postData.OldPassword);
        postData.NewPassword = self.encrypt(postData.NewPassword);
        $.ajax({
            showLoading: true,
            url: self.getSaveUrl(),
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    if (d.Result == null) {
                        $.alert('该用户不存在');
                    } else if (d.Result) {
                        $.show('操作成功');
                        self.close();
                    } else {
                        $.alert('警告', '旧密码错误', 'warning');
                    }
                }
            }
        });
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    close: function () {
        $.closePage();
    },
    getSaveUrl: function () {
        var saveUrl = '../api/services/common/User/ChangePassword';
        return saveUrl;
    },
    encrypt: function (text) {
        var key = "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCrUnbXhVhIdLHLeZnTTVEqyPWU\
                w52Jo7u5DahDZ9pa+JJinCyxbkZ7mnJWi1nPFLeIu9UDSNp4xjKNBzR6Yvfvf3vn\
                iriHf1CJ5EfJgPWTGIHx+1Tvh6xLhgOdNsE6UjZOYQcQ805RDRAN1B6yK2JyTYtF\
                6S7Sgj35SBEnaq0jQQIDAQAB";
        var encrypt = new JSEncrypt();
        encrypt.setPublicKey(key);
        text = encrypt.encrypt(text);
        data = encodeURI(text).replace(/\+/g, '%2B');
        return data;
    }
};