$.pageLoad(function () {
    AlarmDisposalStatistics.init();
});

var AlarmDisposalStatistics = {
    typeData: [
        { value: 'WaterIntake', text: '进水' },
        { value: 'WaterOutlet', text: '出水' }
    ],
    init: function () {
        let self = this;
        self.initControls();
    },
    initControls: function () {
        let self = this;
        $('#wrapper')._layout({
            border: false,
            fit: true
        });

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        $('#ui-form')._form();

        $('#ParentStationId')._combobox({
            prompt: '请选择',
            editable: false,
            panelHeight: 'auto',
            textField: 'FullName',
            valueField: 'Id',
            loader: function (param, success, error) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/queryData/GetBasicStationList',
                    type: 'POST',
                    data: JSON.stringify({ LevelValue: 2 }),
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
            data: [
                { text: '厂1', value: '1' },
                { text: '厂2', value: '2' },
                { text: '厂3', value: '3' }
            ]
        });


        $('#AlarmLevel')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '一级', value: '1' },
                { text: '二级', value: '2' },
                { text: '三级', value: '3' }
            ]
        });

        $('#AlarmType')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '超上限报警', value: 'OutOfUpperLimit' },
                { text: '超下限报警', value: 'OutOfLowerLimit' }
            ]
        });

        let now = moment();
        let endTime = now.format('YYYY-MM-DD');
        let startTime = now.add(-1, 'month').format('YYYY-MM-DD');
        $('#StartTime')._datebox({ value: startTime });
        $('#EndTime')._datebox({ value: endTime });

        $('#btnReset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });

        $('#btnQuery')._linkbutton({
            onClick: function () {
                self.load();
            }
        });

        $('#btnExport')._linkbutton({
            onClick: function () {
                self.export();
            }
        });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: false,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            pageSize: 20,
            sortName: 'CreateTime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmProcess/Statistics',
                    type: 'POST',
                    data: JSON.stringify(getInput),
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success({ total: data.Result.TotalCount, rows: data.Result.Items });
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'CompanyName', title: '公司名称', width: 15, align: 'left', rowspan: 2 },
                { field: 'Name', title: '场站名称', width: 16, align: 'center', rowspan: 2 },
                { title: '一级报警', width: 23, align: 'center', colspan: 3 },
                { title: '二级报警', width: 23, align: 'center', colspan: 3 },
                { title: '三级报警', width: 23, align: 'center', colspan: 3 }

            ], [
                { field: 'LevelOneNumber', title: '次数', width: 7, align: 'center' },
                { field: 'LevelOneCompletedNumber', title: '已处理次数', width: 9, align: 'center' },
                { field: 'LevelOneCompletedRate', title: '处理率', width: 7, align: 'center', formatter: self.getVal },
                { field: 'LevelTwoNumber', title: '次数', width: 7, align: 'center' },
                { field: 'LevelTwoCompletedNumber', title: '已处理次数', width: 9, align: 'center' },
                { field: 'LevelTwoCompletedRate', title: '处理率', width: 7, align: 'center', formatter: self.getVal },
                { field: 'LevelThreeNumber', title: '次数', width: 7, align: 'center' },
                { field: 'LevelThreeCompletedNumber', title: '已处理次数', width: 9, align: 'center' },
                { field: 'LevelThreeCompletedRate', title: '处理率', width: 7, align: 'center', formatter: self.getVal },
            ]]

        });
        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        return $('#mainForm').form('get');
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        $('#dg').datagrid('load');
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    getVal: function (value, row, index) {
        return value > 0 ? (value.toString() + '%') : value;
    },
    export: function () {
        let queryParam = $.param($('#mainForm').form('get'))
        $('#downloader').attr('src', '../api/services/common/AlarmProcess/ExportReport?' + queryParam);
    }
};
