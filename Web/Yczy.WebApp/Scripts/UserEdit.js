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

        $('#UserName')._textbox({
            prompt: '请输入',
            required: true,
            validType: {
                reg: [/^[a-zA-Z0-9]{5,25}$/g, '用户名仅含大小写字母、数字，长度为5到25个字符'],
                remote: [
                    '../api/services/common/User/CheckNotExist'
                    , '该用户名已经被使用'
                    , function () {
                        var id = $('#Id').val();
                        id = $.isNullOrEmpty(id) ? null : id;
                        return { Id: id }
                    }
                ]
            }
        });
        $('#RealName')._textbox({
            prompt: '请输入',
            required: true,
            validType: {
                length: [2, 20]
            }
        });

        if (self.isUpdated()) {
            $('#Password').parents('.col2').remove();
        } else {
            $('#Password')._passwordbox({
                prompt: '请输入',
                required: true,
                validType: {
                    reg: [/(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z]).{8,30}/g, '密码须包含大小写字母和数字，8到30个字符']
                }
            });
        }

        $('#OrganizationName')._textbox({
            prompt: '请选择',
            editable: false,
            buttonText: '选择',
            onClickButton: function () {
                $.openPage('选择组织', 'OrganizationSelect.html?excludedId=' + $('#OrganizationId').val(), self.selectParent, null, 1200, 600);
            },
            icons: [{
                iconCls: 'icon-clear',
                handler: function (e) {
                    $(e.data.target).textbox('clear');
                    $('#OrganizationId').val('');
                }
            }]
        });
        $('#PhoneNumber').numberbox({
            prompt: '请输入国内11位手机号码',
            required: true,
            validType: {
                phoneNumber: ['手机号码格式错误']
            }
        });
        $('#Email')._textbox({
            required: true,
            prompt: '请输入',
            validType: 'email'
        });
        $('#LockoutEnabled').combobox({
            required: true,
            editable: false,
            data: [
                { text: '是', value: "true" },
                { text: '否', value: "false" }
            ],
            panelHeight: 70
        });
        $('#LockoutEnd').datetimebox({
            prompt: '请选择',
            editable: false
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

        var roleList = [];
        $('#RoleList')._datalist({
            height: 200,
            checkbox: true,
            selectOnCheck: false,
            textField: 'Name',
            valueField: 'Code',
            onBeforeSelect: function () { return false; },
            data: roleList,
            onLoadSuccess: function (data) {
                $.each(data.rows, function (i, n) {
                    if (!n.Checkbox) {
                        return true;
                    }
                    var rowIndex = $('#RoleList').datalist('getRowIndex', n);
                    if (rowIndex > -1) {
                        $('#RoleList').datalist('checkRow', rowIndex);
                    }
                });

                if (!self.isUpdated()) {
                    $('#RoleList').datalist('checkRow', 0);
                    $('#RoleList').datalist('checkRow', 1);
                }
            }
        });

        $.initControls();
    },
    load: function () {
        var self = this;
        if (!self.isUpdated()) {
            //新增
            $.ajax({
                showLoading: false,
                url: '../api/services/common/Role/GetAllListByUserId?userId=-1',
                data: { id: id },
                type: 'GET',
                success: function (d) {
                    if (d.Success) {
                        $('#RoleList').datalist('loadData', d.Result);
                    } else {
                        $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                    }
                    $.hidePageLoading();
                }
            });
            $.hidePageLoading();
            return;
        }
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/User/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    d.Result.LockoutEnabled = d.Result.LockoutEnabled.toString();
                    self.oldData = d.Result;
                    $('#mainForm').form('load', d.Result);
                    $('#RoleList').datalist('loadData', d.Result.RoleList);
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
        if (!self.isUpdated()) {
            postData.Password = self.encrypt(postData.Password);
        }
        postData.LockoutEnabled = postData.LockoutEnabled == 'true';
        if ($.isNullOrEmpty(postData.LockoutEnd)) {
            postData.LockoutEnd = null;
        }

        postData.RoleIdList = [];
        var roleList = $('#RoleList').datalist('getChecked');
        $.each(roleList, function (i, n) {
            postData.RoleIdList.push(n.Id);
        });
        $.ajax({
            showLoading: true,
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
            $('#RoleList').datalist('loadData', self.oldData.RoleList);
        }
    },
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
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
    selectParent: function (data) {
        $('#OrganizationName').textbox('setValue', data.Name);
        $('#OrganizationId').val(data.Id);
    },
    getPageName: function () {
        var self = this;
        var pageName = self.isUpdated() ? '编辑用户' : '新建用户';
        return pageName;
    },
    getSaveUrl: function () {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/User/Update' : '../api/services/common/User/Create';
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
    },
    getQueryData: function () {
        var data = { UserId: $.request('id') };
        return data;
    }
};