$.pageLoad(function () {
    FlowQueryData.init();
});

var FlowQueryData = {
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

        var now = new moment();
        var lastDay = (new moment()).subtract(1, 'days');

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
            panelHeight: 98,
            value: 'realtime',
            icons: [],
            data: [
                { text: '实时', value: 'realtime' },
                { text: '分钟级', value: 'minute' },
                { text: '小时级', value: 'hourly' },
                { text: '日级', value: 'daily' }
            ], onChange: function (newVal, oldValue) {
                let now = new moment();
                let lastDay = (new moment()).subtract(1, 'days');
                let lastMonth = (new moment()).subtract(14, 'days');
                let lastYear = (new moment()).subtract(6, 'month');
                $('#EndTime').datetimebox('setValue', now.format('YYYY-MM-DD HH:mm:ss'));
                if (newVal == 'realtime') {
                    $('#StartTime').datetimebox('setValue', lastDay.format('YYYY-MM-DD HH:mm:ss'));
                } else if (newVal == 'hourly') {
                    $('#StartTime').datetimebox('setValue', lastMonth.format('YYYY-MM-DD HH:mm:ss'));
                } else if (newVal == 'daily') {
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
        $('#name').html(self.sensorName + '-' + self.stationName);
        $('#ParameterId').val(self.parameterId);//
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
                    url: '../api/services/common/PublicQueryData/GetHistoryDataList',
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
        $.initControls();
        self.loadChart();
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
            url: '../api/services/common/PublicQueryData/GetAllHistoryDataList',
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
                left: '30px',
                right: '30px',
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
                    }
                }
            ]
        };
        self.chart.setOption(option);
    },
    resizeChart: function () {
        let self = this;
        if (self.chart) {
            self.chart.resize();
        }
    }
};
