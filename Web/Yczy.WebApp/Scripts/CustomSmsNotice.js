$.pageLoad(function () {
    CustomSmsNotice.init();
});

var CustomSmsNotice = {
    oldData: {},
    smsConetentTemplate: '{0}在{1}到{2}进行{3}，在此期间暂停出水水质报警，特此通知',
    init: function () {
        var self = this;
        self.initControls();
        self.load();

        $('#main').delegate('.hcb', 'click', function () {
            if ($(this).is(':checked')) {
                $(this).parents('.ui-group').children('.ui-group-body').find('.cb').prop('checked', true);
            } else {
                $(this).parents('.ui-group').children('.ui-group-body').find('.cb').prop('checked', false);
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
        $('#SmsContent')._textbox({
            required: true,
            editable: true,
            multiline: true,
            height: 80,
            prompt: '请输入短信内容'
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
        self.initialized = true;
    },
    load: function () {
        var self = this;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmReceiver/GetList',
            data: { UnitList: [], IsEnabled: true, MaxResultCount: 1000, SkipCount: 0, Sorting: 'serialnumber desc' },
            type: 'POST',
            success: function (d) {
                if (d.Success) {
                    let data = d.Result.Items;
                    let groups = self.groupBy(data, 'Unit');
                    let content = [];
                    let groupTemplate = $('#groupTemplate').html();
                    let cellTemplate = $('#cellTemplate').html().replace(/\n/g, "");
                    for (var g in groups) {
                        let personArray = [];
                        for (var i in groups[g]) {
                            let person = groups[g][i];
                            personArray.push($.format(cellTemplate, person.RealName, person.Phone));
                        }
                        content.push($.format(groupTemplate, g, personArray.join('')));
                    }
                    $('#main').html(content.join(''));
                } else {
                    $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                }
                $.hidePageLoading();
            }
        });
    },
    save: function () {
        var self = this;
        if (!$('#mainForm').form('validate')) {
            return;
        }
        if ($('.cb:checked').length < 1) {
            $.alert('警告', '未选择接收人', 'warning');
            return;
        }
        const phoneNumberList = [];
        $('.cb:checked').each(function (i, n) {
            phoneNumberList.push($(n).attr('phone'));
        });
        let postData = { PhoneNumberList: phoneNumberList, Content: $('#SmsContent').textbox('getValue'),TemplateParam:'',TemplateCode:'' };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/AlarmProcess/SendSms',
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                } else {
                    $.alert('错误', '发送短信失败，请联系管理员', 'error');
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
    changeSmsContent: function () {
        const self = this;
        if (!self.initialized) {
            return;
        }
        var text = $.format(self.smsConetentTemplate
            , $('#StationName').combobox('getValue')
            , self.getTime($('#StartTime').datetimebox('getValue'))
            , self.getTime($('#EndTime').datetimebox('getValue'))
            , $('#Process').combobox('getValue')
        );
        $('#SmsContent').textbox('setValue', text);
    },
    getTime: function (val) {
        if (val != null && val.length > 16) {
            return val.substring(0, 16)
        }
        return val
    },
    getPhone: function (val) {
        if (val != null && val.length >= 11) {
            return val.substring(0, 3) + '****' + val.substring(7)
        }
        return val
    },
    groupBy: function (array, key) {
        return array.reduce((result, currentItem) => {
            // 使用 key 函数提取分组键，如果是字符串，则直接使用该属性
            // 如果 key 是一个函数，则调用该函数获取分组键
            const groupKey = typeof key === 'function' ? key(currentItem) : currentItem[key];

            // 初始化分组数组（如果尚未创建）
            if (!result[groupKey]) {
                result[groupKey] = [];
            }
            // 将当前项推入对应分组
            result[groupKey].push(currentItem);
            return result;
        }, {});
    }
};