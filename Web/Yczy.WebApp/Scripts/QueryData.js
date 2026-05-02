$.pageLoad(function () {
    QueryData.init();
});

var QueryData = {
    chart: null,
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        let self = this;

        $('#panel')._panel({
            fit: true,
            border: false,
            footer: '#footer'
        });

        $('#layout')._layout({
            border: false,
            fit: true
        });

        $('#northBox')._panel({
            border: true,
            fit: true
        });

        $('#tab')._tabs({
            border: true,
            fit: true,
            tabHeight: 40,
            tabWidth: 100
        });

        $('#ui-form')._form();

        var now = new moment().add(1, 'h');
        var lastDay = (new moment()).subtract(1, 'days');
        var theDayBeforeYesterday = (new moment()).subtract(2, 'days');

        $('#StartTime')._datetimebox({
            required: true,
            icons: [],
            value: lastDay.format('YYYY-MM-DD HH:mm:ss')
        });

        $('#EndTime')._datetimebox({
            required: true,
            icons: [],
            value: now.format('YYYY-MM-DD HH:mm:ss')
        });

        $('#TimeLevel')._combobox({
            editable: false,
            panelHeight: 'auto',
            value: '0',
            icons: [],
            data: [
                { text: '实时', value: '0' },
                { text: '分钟级', value: '1' },
                { text: '小时级', value: '60' },
                { text: '日级', value: '1440' }
            ], onChange: function (newVal, oldValue) {
                let now = new moment();
                let lastDay = (new moment()).subtract(1, 'days');
                let lastMonth = (new moment()).subtract(14, 'days');
                let lastYear = (new moment()).subtract(6, 'month');
                $('#EndTime').datetimebox('setValue', now.format('YYYY-MM-DD HH:mm:ss'));
                if (newVal == '0') {
                    $('#StartTime').datetimebox('setValue', lastDay.format('YYYY-MM-DD HH:mm:ss'));
                } else if (newVal == '60') {
                    $('#StartTime').datetimebox('setValue', lastMonth.format('YYYY-MM-DD HH:mm:ss'));
                } else if (newVal == '1440') {
                    $('#StartTime').datetimebox('setValue', lastYear.format('YYYY-MM-DD HH:mm:ss'));
                }
            }
        });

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

        $('#view')._linkbutton({
            onClick: function () {
                self.view();
            }
        });

        $('#select')._linkbutton({
            onClick: function () {
                self.select();
            }
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });

        $('#download')._linkbutton({
            onClick: function () {
                self.download();
            }
        });

        $('#changePassword')._linkbutton({
            onClick: function () {
                self.changePassword();
            }
        });

        $('#lockout')._linkbutton({
            onClick: function () {
                self.lockout();
            }
        });

        $('#unlock')._linkbutton({
            onClick: function () {
                self.unlock();
            }
        });

        //设置信息
        var data = $.getPageData();
        if (data) {
            self.sensorName = data.SensorName;
            self.stationName = data.StationName;
            self.parameterId = data.ParameterId;
            self.unit = data.Unit;
        } else {
            self.sensorName = $.request('sensorName');
            self.stationName = $.request('stationName');
            self.parameterId = $.request('parameterId');
            self.unit = $.request('unit');
        }
        if ($.isNullOrEmpty(self.unit)) {
            $.ajax({
                async: false,
                url: '../api/services/common/basicSensorParameter/GetById',
                type: 'GET',
                data: { id: self.parameterId },
                success: function (d) {
                    if (d.Success && d.Result) {
                        let sensorParameter = d.Result;
                        self.sensorName = sensorParameter.NoteName;
                        self.stationName = sensorParameter.StationName;
                        self.unit = sensorParameter.Unit;
                        self.referenceUpperLimit = sensorParameter.ReferenceUpperLimit;
                        self.referenceLowerLimit = sensorParameter.ReferenceLowerLimit;
                    }
                }
            });
        }

        $('#name,#name2').html(self.sensorName + '-' + self.stationName);
        $('#ParameterId').val(self.parameterId);
        $('#Unit').val(self.unit);

        $('#dg')._datagrid({
            fit: true,
            border: false,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            idField: 'Time',
            pageList: [20, 30, 50, 100],
            pageSize: 20,
            lines: true,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/queryData/GetHistoryDataList',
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
                    error: function (a, b, c) {
                        error(a, b, c);
                        if (!a.responseText) {
                            return;
                        }
                        try {
                            let msg = $.parseJSON(a.responseText).Error.ValidationErrors[0].Message;
                            $.alert('提示', msg || '', 'error');

                        } catch (err) {
                            $.alert('提示', '产生一个未知错误！', 'error');
                        }
                    }
                });
            },
            columns: [[
                { field: 'Value', title: '值', width: 50, align: 'center', formatter: function (val, row, index) { return val + ' ' + $('#Unit').val() } },
                { field: 'Time', title: '监测时间', width: 50, align: 'center' }
            ]]
        });

        /*报警规则*/
        $('#subForm')._form();

        $('#Description')._textbox({
            multiline: true,
            height: 80
        });

        $('#Remark')._textbox({
            multiline: true,
            height: 80,
            editable: false,
            value: '一级报警(特别严重)>二级报警(严重)\r\n下面是PH设置示例，报警级别越高，上限值越大，下限值越小\r\n一级报警上限：11，二级报警上限：10\r\n一级报警下限：4，二级报警下限：5'
        });

        $('#AlarmRuleName')._textbox({ required: true });

        $('#AlarmType')._combobox({
            required: true,
            editable: false,
            panelHeight: 100,
            data: [
                { text: '手机短信', value: 'Sms' },
                { text: '微信', value: 'WeChat' },
                { text: '手机短信和微信', value: 'SmsAndWeChat' }
            ]
        });
        $('#LimitType')._combobox({
            required: true,
            editable: false,
            panelHeight: 100,
            data: [
                { text: '上限', value: 'UpperLimit' },
                { text: '下限', value: 'LowerLimit' },
                { text: '上下限', value: 'UpperAndLowerLimits' }
            ]
        });
        $('#LevelOneUpperLimit,#LevelTwoUpperLimit,#LevelThreeUpperLimit,#LevelThreeLowerLimit,#LevelTwoLowerLimit,#LevelOneLowerLimit')._numberbox({ precision: 4 });

        $('#NotificationIntervalMinutes')._numberbox({ required: true, min: 0, max: 9999, value: 5 });
        $('#SerialNumber')._numberbox();
        $('#IsEnabled')._combobox({
            required: true,
            editable: false,
            panelHeight: 'auto',
            icons: [],
            data: [{ text: '是', value: 'true', selected: true }, { text: '否', value: 'false' }]

        });

        $('#ReferenceUpperLimit,#ReferenceLowerLimit')._numberbox({ precision: 4 });

        $('#save')._linkbutton({
            iconCls: 'icon-save',
            onClick: function () {
                self.saveRule();
            }
        });

        $('#saveReferenceLimit')._linkbutton({
            iconCls: 'icon-save',
            onClick: function () {
                self.saveReferenceLimit();
            }
        });

        $('#removeRule')._linkbutton({
            iconCls: 'icon-remove',
            onClick: function () {
                self.removeRule();
            }
        });
        $('#StartExportDate')._datebox({ editable: false, value: theDayBeforeYesterday.format('YYYY-MM-DD'), icons: [] });

        $('#exportWaterPressureReport')._linkbutton({
            iconCls: 'ui-export',
            onClick: function () {
                self.exportWaterPressureReport();
            }
        });
        $.initControls();
        self.loadChart();
        self.loadRule();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: 'desc' };
        $.extend(data, $('#mainForm').form('get'));
        return data;
    },
    reload: function () {
        $('#dg').datagrid('reload');
    },
    load: function () {
        let self = this;
        if (!$('#mainForm').form('validate')) {
            return;
        }
        $('#dg').datagrid('load');
        self.loadChart();
    },
    close: function () {
        $.closePage();
    },
    download: function () {
        let self = this;
        let filter = $.extend({ Sorting: 'asc' }, $('#mainForm').form('get'));
        let queryParam = $.param(filter)
        $('#downloader').attr('src', '../api/services/common/PublicQueryData/Export?' + queryParam);
    },
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看用户', 'UserView.html?id=' + row.Id, null, null, 1200, 600);
    },
    reset: function () {
        $('#mainForm').form('reset');
    },
    selectParent: function (data) {
        $('#OrganizationName').textbox('setValue', data.Name);
        $('#OrganizationId').val(data.Id);
    },
    loadChart: function () {
        let self = this;
        let filter = $.extend({ Sorting: 'asc' }, $('#mainForm').form('get'));
        let d = [];
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/queryData/GetAllHistoryDataList',
            type: 'POST',
            data: JSON.stringify(filter),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    d = data.Result;
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function (a, b, c) {
                error(a, b, c);
                if (!a.responseText) {
                    return;
                }
                try {
                    let msg = $.parseJSON(a.responseText).Error.ValidationErrors[0].Message;
                    $.alert('提示', msg || '', 'error');
                } catch (err) {
                    $.alert('提示', '产生一个未知错误！', 'error');
                }
            }
        });

        $.each(d, function (i, m) {
            m.Time = moment(m.Time, "YYYY-MM-DD HH:mm:ss").toDate();
        });
        self.chart = echarts.init(document.getElementById('chart'));

        let title = $.format('{0}-{1}', self.sensorName, self.stationName);
        let unit = self.unit;

        let option = {
            color: [
                '#16afcc'
            ],
            grid: {
                left: '50px',
                right: '100px',
                bottom: '12%',
                top: '80px',
                containLabel: true
            },
            tooltip: {
                trigger: 'axis'
            },
            title: {
                left: 'center',
                text: title,
                top: '15px'
            },
            toolbox: {
                feature: {
                    restore: {},
                    saveAsImage: {}
                },
                right: '30px'
            },
            dataset: {
                dimensions: ['Time', 'Value'],
                source: d
            },
            xAxis: {
                type: 'time',
                boundaryGap: false
            },
            yAxis: {
                type: 'value',
                boundaryGap: [0, '100%'],
                axisLabel: {
                    formatter: '{value} ' + unit
                }
            },
            dataZoom: [
                {
                    type: 'inside',
                    start: 80,
                    end: 100
                },
                {
                    start: 0,
                    end: 20
                }
            ],
            series: [
                {
                    name: self.sensorName,
                    type: 'line',
                    smooth: true,
                    showSymbol: 'true',
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 1,
                            x2: 0,
                            y2: 0,
                            colorStops: [{
                                offset: 0, color: 'rgba(24,192,244,0.2)'
                            }, {
                                offset: 1, color: 'rgba(24,192,244,0.6)'
                            }],
                            toGlobalCoord: false
                        }
                    },
                    markLine: self.getMarkLine()
                }
            ]
        };
        self.chart.setOption(option);
    },
    loadRule: function () {
        let self = this;
        $('#ReferenceUpperLimit').numberbox('setValue', self.referenceUpperLimit);
        $('#ReferenceLowerLimit').numberbox('setValue',self.referenceLowerLimit);
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/AlarmRule/GetByParameterId?parameterId=' + self.parameterId,
            type: 'GET',
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    if (data.Result != null) {
                        if (data.Result.IsEnabled) {
                            data.Result.IsEnabled = 'true';
                        } else {
                            data.Result.IsEnabled = 'false';
                        }
                        self.alarmRule = data.Result;
                        $('#subForm').form('load', data.Result);
                    }
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function (a, b, c) {
                error(a, b, c);
                if (!a.responseText) {
                    return;
                }
                try {
                    let msg = $.parseJSON(a.responseText).Error.ValidationErrors[0].Message;
                    $.alert('提示', msg || '', 'error');
                } catch (err) {
                    $.alert('提示', '产生一个未知错误！', 'error');
                }
            }
        });

    },
    resizeChart: function () {
        let self = this;
        if (self.chart) {
            self.chart.resize();
        }
    }, getMarkLine: function () {
        let self = this;
        let result = {
            data: [
            ],
            label: {
                distance: [40, 10],
                formatter: $.format('{c} {0}\n{b}', self.unit || ''),
                textStyle: { align: 'center', lineHeight: 16, fontSize: 12 }
            }
        };
        if (self.referenceUpperLimit) {
            result.data.push({ name: '上限值', yAxis: self.referenceUpperLimit, lineStyle: { color: '#FF0000' } });
        }
        if (self.referenceLowerLimit) {
            result.data.push({ name: '下限值', yAxis: self.referenceLowerLimit, lineStyle: { color: '#FF7804' } });
        }
        return result;
    }, saveRule: function () {
        let self = this;
        let postData = $('#subForm').form('get');
        if ($.isNullOrEmpty(postData.NotificationIntervalMinutes)) {
            $.alert('警告', '通知间隔分钟不能为空', 'warning');
            return;
        }
        if ($.isNullOrEmpty(postData.LevelOneUpperLimit)
            && $.isNullOrEmpty(postData.LevelOneLowerLimit)
            && $.isNullOrEmpty(postData.LevelTwoUpperLimit)
            && $.isNullOrEmpty(postData.LevelTwoLowerLimit)) {
            $.alert('警告', '报警上限值或下限值不能为空', 'warning');
            return;
        }
        let url = '';
        if ($.isNullOrEmpty(postData.Id)) {
            url = '../api/services/common/AlarmRule/Create';
            postData.AlarmRuleName = $.format('{0}-{1}', self.sensorName, self.stationName);
            postData.AlarmType = 'Sms';
            postData.LimitType = 'UpperAndLowerLimits';
            postData.SerialNumber = 100;
        } else {
            url = '../api/services/common/AlarmRule/Update';
        }
        let alarmRule = {};
        $.ajax({
            async: false,
            url: url,
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    alarmRule = d.Result;
                    //设置报警规则
                    $('#Id').val(alarmRule.Id);
                    $.show('操作成功');
                }
            }
        });

        let parameterId = self.parameterId;
        let alarmRuleId = alarmRule.Id;
        let postData2 = { Id: parameterId, AlarmRuleId: alarmRuleId, ReferenceUpperLimit: postData.ReferenceUpperLimit, ReferenceLowerLimit: postData.ReferenceLowerLimit };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/BasicSensorParameter/UpdateAlarmRuleTwo',
            type: 'POST',
            data: JSON.stringify(postData2),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                }
            }
        });
    }, removeRule: function () {
        let self = this;
        let parameterId = self.parameterId;
        let alarmRuleId = $('#Id').val();
        if ($.isNullOrEmpty(alarmRuleId)) {
            $.alert('提示', '当前未设置报警规则', 'info');
            return;
        }
        $.confirm('确认', '确认要删除报警规则？', function (r) {
            if (r) {
                let postData = { Id: parameterId, AlarmRuleId: alarmRuleId };
                $.ajax({
                    showLoading: true,
                    url: '../api/services/common/BasicSensorParameter/RemoveAlarmRule',
                    type: 'POST',
                    data: JSON.stringify(postData),
                    contentType: 'application/json',
                    success: function (d) {
                        if (d.Success) {
                            $.show('操作成功');
                            $('#Id').val('');
                            $('#LevelOneUpperLimit,#LevelTwoUpperLimit,#LevelThreeUpperLimit,#LevelThreeLowerLimit,#LevelTwoLowerLimit,#LevelOneLowerLimit').numberbox('clear');
                        }
                    }
                });
            }
        });
    }, exportWaterPressureReport: function () {
        let self = this;
        let filter = { startExportDate: $('#StartExportDate').datebox('getValue'), parameterId: $('#ParameterId').val() };
        if ($.isNullOrEmpty(filter.startExportDate)) {
            $.alert('警告', '开始日期不能为空', 'warning');
            return;
        }
        let queryParam = $.param(filter);
        $('#downloader').attr('src', '../api/services/common/PublicQueryData/ExportWaterPressure?' + queryParam);
    }, saveReferenceLimit: function () {
        let self = this;
        let postData = { Id: self.parameterId, ReferenceUpperLimit: $('#ReferenceUpperLimit').numberbox('getValue'), ReferenceLowerLimit: $('#ReferenceLowerLimit').numberbox('getValue') };
        $.ajax({
            showLoading: true,
            url: '../api/services/common/BasicSensorParameter/UpdateReferenceLimit',
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                }
            }
        });
    }
};
