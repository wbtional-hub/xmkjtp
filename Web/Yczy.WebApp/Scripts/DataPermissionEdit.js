$.pageLoad(function () {
    DataPermissionEdit.init();
});

var DataPermissionEdit = {
    multiselect: false,
    allGroupList: null,
    ownGroupList: null,
    userId: null,
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;
        self.userId = $.getPageData().UserId;

        $('#box').delegate('.ui-layout-enable', 'click', function () {
            if ($(this).is(':checked')) {
                $(this).parents('tr').find('.ui-layout-cb').removeAttr('disabled');
            } else {
                $(this).parents('tr').find('.ui-layout-cb').attr('checked', false).attr('disabled', true);
            }
        });

        $('#box').delegate('.ui-check-all', 'click', function () {
            if ($(this).is(':checked')) {
                $('.ui-layout-enable').not(':checked').prop('checked', true);
                $('.ui-layout-cb').removeAttr('disabled').prop('checked', true);
            } else {
                $('.ui-layout-enable:checked').prop('checked', false);
                $('.ui-layout-cb').attr('checked', false).attr('disabled', true);
            }
        });

        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });

        $('#ui-form')._form();

        $('#btnReset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });

        $('#save')._linkbutton({
            onClick: function () {
                self.save();
            }
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        }); 

        $('#cancelReceivingIncomingSmsAlarm')._linkbutton({
            onClick: function () {
                self.cancelReceivingIncomingSmsAlarm();
            }
        });

        $('#receivingIncomingWeChatAlarm')._linkbutton({
            onClick: function () {
                self.receivingIncomingWeChatAlarm();
            }
        });

        $('#receivingWeChatAlarm')._linkbutton({
            onClick: function () {
                self.receivingWeChatAlarm();
            }
        });

        $('#openFactoryLevelPermission')._linkbutton({
            onClick: function () {
                self.openFactoryLevelPermission();
            }
        });

        $('#openOperationPermission')._linkbutton({
            onClick: function () {
                self.openOperationPermission();
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function () {
        var data = { MaxResultCount: 99999, SkipCount: 0, Sorting: 'serialnumber asc' };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    getQueryData2: function () {
        let self = this;
        return { MaxResultCount: 99999, SkipCount: 0, UserId: self.userId };
    },
    reload: function () {

    },
    load: function () {
        let self = this;
        let filterDto = self.getQueryData();
        let allGroupList = [];
        let ownGroupList = [];
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/groupinfo/GetList',
            type: 'POST',
            data: JSON.stringify(filterDto),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    allGroupList = data.Result.Items;
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function () {
                $.alert('提示', '请求错误', 'error');
            }
        });

        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/userandstation/getlist',
            type: 'POST',
            data: JSON.stringify(self.getQueryData2()),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    ownGroupList = data.Result.Items;
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function () {
                $.alert('提示', '请求错误', 'error');
            }
        });
        self.allGroupList = allGroupList;
        self.ownGroupList = ownGroupList;
        self.initRows();
    },
    initRows: function () {
        let self = this;
        let rows = [];
        let table = $('#firstTemplate').html();
        let row = $('#secondTemplate').html();

        $.each(self.allGroupList, function (i, m) {
            rows.push($.format(row, m.StationName + '(' + m.GroupName + ')', m.Id, m.StationId, m.Id, self.userId));
        });
        $('#box').append($.format(table, rows.join('')));

        $.each(self.ownGroupList, function (j, n) {
            let row = $('#row' + n.GroupId);
            row.attr('dataid', n.Id);
            row.find('.ui-layout-enable').attr('checked', true);
            row.find('.ui-layout-cb').removeAttr('disabled');
            row.find('.ui-layout-one').attr('checked', n.ReceiveLevelOneAlarm);
            row.find('.ui-layout-two').attr('checked', n.ReceiveLevelTwoAlarm);
            row.find('.ui-layout-three').attr('checked', n.ReceiveLevelThreeAlarm);
            row.find('.ui-layout-four').attr('checked', n.ReceiveLevelOneAlarmOnWeChat);
            row.find('.ui-layout-five').attr('checked', n.ReceiveLevelTwoAlarmOnWeChat);
            row.find('.ui-layout-six').attr('checked', n.ReceiveLevelThreeAlarmOnWeChat);
            row.find('.ui-layout-seven').attr('checked', n.ReceiveConstantValueAlarm);
            row.find('.ui-layout-eight').attr('checked', n.ReceiveConstantValueAlarmOnWeChat);

        });
    },
    select: function () {
        var self = this;
        if (self.multiselect) {
            var rows = $('#dg').datagrid('getChecked');
            if (rows == null || rows.length == 0) {
                $.alert('警告', '未选中一行', 'warning');
                return;
            }
            $.closePageAndCallback(rows);
        } else {
            var row = $('#dg').datagrid('getSelected');
            if (row == null) {
                $.alert('警告', '未选中一行', 'warning');
                return;
            }
            $.closePageAndCallback(row);
        }
    },
    openFactoryLevelPermission: function () {
        //取消进水报警，开启出水报警
        $(".ui-data-row td:contains('进水')").next().children('.ui-layout-enable:checked').parents('.ui-data-row').find('.ui-layout-cb').prop('checked', false);
        $(".ui-data-row td:contains('出水')").next().children('.ui-layout-enable:checked').parents('.ui-data-row').find('.ui-layout-cb').prop('checked', true);
    },
    openOperationPermission: function () {
        //开启进水阈值微信、恒值短信和微信，开启出水报警
        $(".ui-data-row td:contains('进水')").next().children('.ui-layout-enable:checked').parents('.ui-data-row').find('.ui-layout-one,.ui-layout-two,.ui-layout-three').prop('checked', false);
        $(".ui-data-row td:contains('进水')").next().children('.ui-layout-enable:checked').parents('.ui-data-row').find('.ui-layout-four,.ui-layout-five,.ui-layout-six,.ui-layout-seven,.ui-layout-eight').prop('checked', true);
        $(".ui-data-row td:contains('出水')").next().children('.ui-layout-enable:checked').parents('.ui-data-row').find('.ui-layout-cb').prop('checked', true);
    },
    close: function () {
        $.closePage();
    },
    reset: function () {
        let self = this;
        $('#box').empty();
        self.initRows();
    },
    save: function () {
        let self = this;
        let data = [];
        $('.ui-data-row').each(function () {
            var row = $(this);
            if (row.find('.ui-layout-enable').is(':checked')) {
                data.push({
                    UserId: row.attr('user'),
                    StationId: row.attr('station'),
                    GroupId: row.attr('group'),
                    ReceiveLevelOneAlarm: row.find('.ui-layout-one').is(':checked'),
                    ReceiveLevelTwoAlarm: row.find('.ui-layout-two').is(':checked'),
                    ReceiveLevelThreeAlarm: row.find('.ui-layout-three').is(':checked'),
                    ReceiveLevelOneAlarmOnWeChat: row.find('.ui-layout-four').is(':checked'),
                    ReceiveLevelTwoAlarmOnWeChat: row.find('.ui-layout-five').is(':checked'),
                    ReceiveLevelThreeAlarmOnWeChat: row.find('.ui-layout-six').is(':checked'),
                    ReceiveConstantValueAlarm: row.find('.ui-layout-seven').is(':checked'),
                    ReceiveConstantValueAlarmOnWeChat: row.find('.ui-layout-eight').is(':checked')
                });
            }
        });
        let postData = { Data: data, UserId: self.userId };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/userandstation/Save',
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.show('操作成功');
                    $.closePageAndCallback();
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function () {
                $.alert('提示', '请求错误', 'error');
            }
        });
    }
};
