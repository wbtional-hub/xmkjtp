$.pageLoad(function () {
    AlarmShieldingEdit.init();
});

var AlarmShieldingEdit = {
    oldData: {},
    permission: { "all": false, "idList": [] },
    init: function () {
        var self = this;
        self.initPermission();
        self.initControls();
        self.load();
    },
    initPermission: function () {
        var self = this;
        var token = $.cookie('EL-ADMIN-TOEKN');
        if ($.isNullOrEmpty(token)) {
            return;
        }
        $.ajax({
            url: '../../prod-api/api/users/queryDeptId',
            type: 'GET',
            async: false,
            headers: { Authorization: token },
            success: function (d) {
                self.permission = d;
            }
        });
    },
    initControls: function () {
        var self = this;

        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });
        $('#mainForm')._form();

        $('#StationId')._combobox({
            prompt: '请选择',
            required: true,
            editable: false,
            panelHeight: '300',
            textField: 'FullName',
            valueField: 'Id',
            loader: function (param, success, error) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/queryData/GetBasicStationList',
                    type: 'POST',
                    data: JSON.stringify({ LevelValue: 4 }),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success(data.Result.Items);
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            loadFilter: function (data) {
                if (!self.permission.all && self.permission.idList.length > 0) {
                    var ret = [];
                    $.each(self.permission.idList, function (i, m) {
                        $.each(data, function (j, n) {
                            if (m == n.Id) {
                                ret.push(n);
                            }
                        });
                    });
                    if (ret.length > 0) {
                        return ret;
                    }
                }
                return data;
            },
            onSelect: function (record) {
                $('#StationName').val(record.Name);
            }
        });

        $('#ShieldingReason')._combobox({
            required: true,
            editable: true,
            prompt: '请选择或输入屏蔽原因',
            panelHeight: 'auto',
            data: [
                { text: '设备维护调试', value: '设备维护调试' },
                { text: '比对监测', value: '比对监测' }
            ]
        });

        var boolData = [{ text: '是', value: 'true' }, { text: '否', value: 'false',checked: true }];
        $('#HasCod,#HasNh3n,#HasTp,#HasTn,#HasPh')._combobox({
            required: true,
            editable: false,
            panelHeight: 'auto',
            data: boolData,
            value: 'false'
        });

        $('#ShieldingSubmitter')._textbox({ required: true });
        var now = moment();
        $('#ShieldingStartTime')._datetimebox({ required: true, value: now.format('YYYY-MM-DD HH:mm:00'), showSeconds: false });
        var endDefault = now.add(2, 'hours').format('YYYY-MM-DD HH:mm:00');
        $('#ShieldingEndTime')._datetimebox({ required: true, value: endDefault, showSeconds: false });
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
            url: '../api/services/common/AlarmShielding/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    var r = d.Result;
                    r.HasCod = r.HasCod ? 'true' : 'false';
                    r.HasNh3n = r.HasNh3n ? 'true' : 'false';
                    r.HasTp = r.HasTp ? 'true' : 'false';
                    r.HasTn = r.HasTn ? 'true' : 'false';
                    r.HasPh = r.HasPh ? 'true' : 'false';
                    
                    self.oldData = r;
                    $('#mainForm').form('load', r);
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
        
        var now = moment();
        var start = moment(postData.ShieldingStartTime);
        var end = moment(postData.ShieldingEndTime);

        // 1、检查“屏蔽结束时间”大于当前时间
        if (end.isSameOrBefore(now)) {
            $.alert('警告', '屏蔽结束时间必须大于当前时间', 'warning');
            return;
        }

        // 2、检查“屏蔽结束时间”大于“屏蔽开始时间”
        if (end.isSameOrBefore(start)) {
            $.alert('警告', '屏蔽结束时间必须大于屏蔽开始时间', 'warning');
            return;
        }

        // 3、检查屏蔽指标至少一个选择为是
        if (postData.HasCod !== 'true' && 
            postData.HasNh3n !== 'true' && 
            postData.HasTp !== 'true' && 
            postData.HasTn !== 'true' && 
            postData.HasPh !== 'true') {
            $.alert('警告', '屏蔽指标至少选择一个为是', 'warning');
            return;
        }

        // Convert string 'true'/'false' back to bool
        postData.HasCod = postData.HasCod === 'true';
        postData.HasNh3n = postData.HasNh3n === 'true';
        postData.HasTp = postData.HasTp === 'true';
        postData.HasTn = postData.HasTn === 'true';
        postData.HasPh = postData.HasPh === 'true';

        $.confirm('确认', '确认保存？', function (r) {
            if (r) {
                $.ajax({
                    url: self.getSaveUrl(),
                    type: 'POST',
                    data: JSON.stringify(postData),
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Success) {
                            $.show('操作成功');
                            self.closeAndCall();
                        } else {
                            $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                        }
                    }
                });
            }
        });
    },
    reset: function () {
        var self = this;
        if ($.isEmptyObject(self.oldData)) {
            $('#mainForm').form('reset');
            //var now = moment().format('YYYY-MM-DD HH:mm:ss');
            //$('#ShieldingSubmitTime').datetimebox('setValue', now);
            //$('#ShieldingStartTime').datetimebox('setValue', now);
            //$('#ShieldingEndTime').datetimebox('setValue', moment().add(1, 'days').format('YYYY-MM-DD HH:mm:ss'));
            //$('#HasCod,#HasNh3n,#HasTp,#HasTn,#HasPh').combobox('setValue', 'false');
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
        // AlarmShieldingAppService Update is specifically for unshielding, not general edit.
        // So this page is strictly for Create.
        return '../api/services/common/AlarmShielding/Create';
    }
};