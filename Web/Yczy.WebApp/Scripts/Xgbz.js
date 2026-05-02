$.pageLoad(function () {
    Xigang.init();
    AlarmDisposalList.init();
});

let Xigang = {
    chart: null,
    myChart: null,
    parameterList: [],
    dict: {},
    stationId: '101101',
    realtimeData: {
        data: [
            { Id: "502912943093059584", Name: "今日提升水量", Text: null, Value: null, Time: null, Unit: "m³" },
            { Id: "506957516375199744", Name: "今日用电量", Text: null, Value: null, Time: null, Unit: "kW·h" },
            { Id: "502907691941892096", Name: "泵井水位", Text: null, Value: null, Time: null, Unit: "m" },
            { Id: "502913565976563712", Name: "出水瞬时流量", Text: null, Value: null, Time: null, Unit: "m³/h" },
            { Id: "506959105324355584", Name: "今日用水量", Text: null, Value: null, Time: null, Unit: "m³" },
            { Id: "502920655575060480", Name: "今日雨量", Text: null, Value: null, Time: null, Unit: "mm" }
        ]
    },
    realtimeDataDict: {},
    init: function () {
        let self = this;
        self.initControls();
        self.initRealtimeData();
        self.initChart(); 
        //self.initYdlChart();
        self.initDevice();
        self.refreshJrbjsl();
        self.refreshBjlj();
        WS.init('101101', true);
        self.load();
        $(window).resize(function () {
            self.chart.resize();
            //self.myChart.resize();
        });
        setInterval(function () {
            self.refreshJrbjsl();
            self.refreshBjlj();
        }, 20000);
    },
    initControls: function () {
        let self = this;
        $('.ui-bool-btn').click(function (sender) {
            let self = this;
            let hasClass = $(self).hasClass('ui-bool-btn-selected');
            let tagCls = $(self).attr('tagCls');
            if (!hasClass) {
                $('.ui-bool-btn').not(self).removeClass('ui-bool-btn-selected');
                $(self).addClass('ui-bool-btn-selected');

                $(tagCls).removeClass('ui-hide');
                $(self).parent().next().children().not($(tagCls)).addClass('ui-hide');
            }
        });

        $('.ui-menu-link').click(function () {
            if ($(this).hasClass('ui-menu-link-selected')) {
                return;
            }
            $('.ui-menu-link').not($(this)).removeClass('ui-menu-link-selected');
            $(this).addClass('ui-menu-link-selected');
            let tabid = $(this).attr('tabid');
            $('.ui-tab-item').not($(tabid)).addClass('ui-hide');
            $(tabid).removeClass('ui-hide');
            if (tabid == '#t5') {
                $('#tabLayout5').layout('resize', {
                    width: '100%',
                    height: '100%'
                });
            } else if (tabid == '#t6') {
                $('#tabLayout6').layout('resize', {
                    width: '100%',
                    height: '100%'
                });
            } else if (tabid == '#t7') {
                $('#tabLayout7').layout('resize', {
                    width: '100%',
                    height: '100%'
                });
            } else if (tabid == '#t8') {
                $('#tabLayout8').layout('resize', {
                    width: '100%',
                    height: '100%'
                });
            }
        });

        $('.ui-video-box').click(function () {
            let url = $(this).attr('url');
            let name = $(this).children('.ui-video-name').text();
            if (url) {
                $.openPage(name, url, null, null, 1200, 900);
            }
        });

        $('#bntDc')._linkbutton({
            onClick: function () {
                let self = this;
                let dcrq = $('#StartTime5').datebox('getValue');
                let jzrq = $('#EndTime5').datebox('getValue');
                if (dcrq) {
                    let filter = { startExportDate: dcrq, endExportDate: jzrq, stationId: '101101' };
                    let queryParam = $.param(filter)
                    $('#downloader').attr('src', '../api/services/common/PublicQueryData/ExportPumpStationDailyReport?' + queryParam);
                }
            }
        });
        //报表
        $('#btnQuery5')._linkbutton({
            onClick: function () {
                $('#dg').datagrid('load');
            }
        });
        $('#btnReset5')._linkbutton({
            onClick: function () {
                $('#mainForm5').form('reset');
            }
        });

        //操作记录
        $('#btnQuery6')._linkbutton({
            onClick: function () {
                $('#dgCzjl').datagrid('load');
            }
        });
        $('#btnReset6')._linkbutton({
            onClick: function () {
                $('#mainForm6').form('reset');
            }
        });

        //访客记录
        $('#btnQuery7')._linkbutton({
            onClick: function () {
                $('#dgKmjl').datagrid('load');
            }
        });
        $('#btnReset7')._linkbutton({
            onClick: function () {
                $('#mainForm7').form('reset');
            }
        });

        $('#tabLayout5')._layout({
            border: false,
            fit: true
        });
        $('#northBox5')._panel({
            border: true,
            fit: true
        });
        $('#StartTime5')._datebox({ icons: [], value: new moment().format('YYYY-MM-DD') });
        $('#EndTime5')._datebox({ icons: [], value: new moment().format('YYYY-MM-DD') });


        $('#tabLayout6')._layout({
            border: false,
            fit: true
        });
        $('#northBox6')._panel({
            border: true,
            fit: true
        });
        $('#StartTime6')._datebox({ icons: [], value: new moment().add(-1, 'month').format('YYYY-MM-DD') });
        $('#EndTime6')._datebox({ icons: [], value: new moment().format('YYYY-MM-DD') });

        $('#tabLayout7')._layout({
            border: false,
            fit: true
        });
        $('#northBox7')._panel({
            border: true,
            fit: true
        });
        $('#StartTime7')._datebox({ icons: [], value: new moment().add(-1, 'month').format('YYYY-MM-DD') });
        $('#EndTime7')._datebox({ icons: [], value: new moment().format('YYYY-MM-DD') });

        $('#dg')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: false,
            fitColumns: false,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar',
            idField: 'Id',
            sortName: 'creationtime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/publicQueryData/GetPumpStationDailyReport',
                    type: 'GET',
                    data: { startExportDate: $('#StartTime5').datebox('getValue'), endExportDate: $('#EndTime5').datebox('getValue'), stationId: self.stationId },
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success({ rows: data.Result });
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'Time', title: '时间', width: 140, rowspan: 2, align: 'center' },
                { title: '出水流量', colspan: 2 },
                { title: '水位', colspan: 1 },
                { title: '用电', colspan: 1 },
                { title: '自用水', colspan: 1 },
                { title: '雨量计', colspan: 2 },
                { title: '1#格栅', colspan: 2 },
                { title: '2#格栅', colspan: 2 },
                { title: '除臭设备', colspan: 2 },
                { title: '1#潜污泵', colspan: 3 },
                { title: '2#潜污泵', colspan: 3 },
                { title: '3#潜污泵', colspan: 3 }
            ], [
                { field: 'Ljll', title: '累积流量(m³)', width: 100, align: 'center' },
                { field: 'Ssll', title: '瞬时流量(m³/h)', width: 120, align: 'center' },
                /*{ field: 'Gsqsw', title: '格栅前水位(m)', width: 100, align: 'center' },*/
                { field: 'Bksw', title: '泵井水位(m)', width: 100, align: 'center' },
                /*{ field: 'Jljsw', title: '截流井水位(m)', width: 100, align: 'center',hide:true },*/
                { field: 'Ydl', title: '总用电量(kW·h)', width: 120, align: 'center' },
                { field: 'Zysljll', title: '自用水量(m³)', width: 100, align: 'center' },
                { field: 'Xsyl', title: '小时雨量(mm)', width: 100, align: 'center' },
                { field: 'Ljyl', title: '今日雨量(mm)', width: 100, align: 'center' },
                { field: 'Gsyxzt1', title: '运行状态', width: 80, align: 'center' },
                { field: 'Gsyxsj1', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Gsyxzt2', title: '运行状态', width: 80, align: 'center' },
                { field: 'Gsyxsj2', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Ccyxzt', title: '运行状态', width: 80, align: 'center' },
                { field: 'Ccyxsj', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxzt1', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj1', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl1', title: '电流(A)', width: 100, align: 'center' },
                { field: 'Sbyxzt2', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj2', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl2', title: '电流(A)', width: 100, align: 'center' },
                { field: 'Sbyxzt3', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj3', title: '累积运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl3', title: '电流(A)', width: 100, align: 'center' },
            ]]
        });


        $('#dgCzjl')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar2',
            idField: 'Id',
            loader: function (param, success, error) {
                var getInput = self.getCzjlQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/basicOperationRecord/GetList',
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
                { field: 'StationName', title: '场站名称', width: 100, align: 'center' },
                { field: 'DeviceName', title: '设备名称', width: 100, align: 'center' },
                { field: 'OperationName', title: '操作内容', width: 180, align: 'center' },
                { field: 'Reason', title: '操作原因', width: 180, align: 'center' },
                { field: 'CreatorRealName', title: '操作人', width: 80, align: 'center' },
                { field: 'CreationTime', title: '操作时间', width: 120, align: 'center' },
            ]]
        });

        //访客记录
        $('#dgKmjl')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar3',
            idField: 'Id',
            pageSize: 20,
            sortName: 'CreationTime',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = self.getFkjlQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/visitorRegistration/GetList',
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
                { field: 'UnitName', title: '单位名称', width: 15, align: 'center' },
                { field: 'PersonnelName', title: '人员名字', width: 20, align: 'center' },
                { field: 'Reason', title: '事由', width: 25, align: 'center' },
                { field: 'Telephone', title: '联系电话', width: 10, align: 'center' },
                { field: 'EntryDuration', title: '预计进入时长(小时)', width: 15, align: 'center' },
                { field: 'CreationTime', title: '创建时间', width: 15, align: 'center' }
            ]]
        });

        $.initControls();
    },
    getCzjlQueryData: function (param) {
        let self = this;
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, StationId: self.stationId };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
        $.extend(data, { StartTime: $('#StartTime6').datebox('getValue'), EndTime: $('#EndTime6').datebox('getValue') });
        return data;
    },
    getFkjlQueryData: function (param) {
        let self = this;
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, StationId: self.stationId };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
        $.extend(data, { StartTime: $('#StartTime7').datebox('getValue'), EndTime: $('#EndTime7').datebox('getValue') });
        return data;
    },
    load: function () {

    },
    refreshData: function () {
        let self = this;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/LoadData/Refresh',
            type: 'POST',
            data: JSON.stringify(self.parameterList),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $.each(data.Result, function (i, n) {
                        //更新工况数据
                        let p = self.dict[n.ParameterId];
                        if (p && p.Value() != n.Value) {
                            p.Value(n.Text != null ? n.Text : (n.Value != null ? n.Value : '-'));
                            //p.t(n.Time);
                        }

                        //更新实时数据
                        let p2 = self.realtimeDataDict[n.ParameterId];
                        if (p2 && p2.Value() != n.Value) {
                            p2.Value(n.Text != null ? n.Text : (n.Value != null ? n.Value : '-'));
                        }
                    });
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    initRealtimeData: function () {
        let self = this;
        self.realtimeDataViewModel = ko.mapping.fromJS(self.realtimeData);
        let dom = document.getElementById('realtimeData');
        ko.applyBindings(self.realtimeDataViewModel, dom);

        $.each(self.realtimeDataViewModel.data(), function (i, m) {
            self.realtimeDataDict[m.Id()] = m;
        });
    },
    initDevice: function () {
        let self = this;

        //设备工况
        self.viewModel = ko.mapping.fromJS(SBGK);
        let dom = document.getElementById('t2');
        ko.applyBindings(self.viewModel, dom);

        $.each(Xigang.viewModel.DeviceList(), function (i, m) {
            $.each(m.TagList(), function (k, p) {
                self.parameterList.push(p.Id());
                self.dict[p.Id()] = p;
            });
        });

        //电力工况
        self.viewModel2 = ko.mapping.fromJS(DLGK);
        let dom2 = document.getElementById('t3');
        ko.applyBindings(self.viewModel2, dom2);

        $.each(Xigang.viewModel2.DeviceList(), function (i, m) {
            $.each(m.TagList(), function (k, p) {
                self.parameterList.push(p.Id());
                self.dict[p.Id()] = p;
            });
        });

        //点击远程控制
        $('#t2,#t3').delegate('.ui-row-control-link', 'click', function (event) {
            event.stopPropagation();
            let parameterId = $(this).attr('key');
            let device = encodeURIComponent($(this).attr('device'));
            $.openPage('设备控制', $.format('DeviceControl.html?parameterId={0}&device={1}', parameterId, device), function (d) { }, null, 400, 360, true);
        });

        //查看历史数据
        $('#t2,#t3').delegate('.ui-device-row', 'click', function (event) {
            let parameterId = $(this).attr('key');
            let postData = { SensorName: '', StationName: '', ParameterId: parameterId, Unit: '' };
            parent.$.openPage('查看数据', 'QueryData.html', null, postData, 1200, 800);
        });

        //刷新数据
        self.refreshData();
        //定时5s一次刷新数据
        setInterval(function () {
            self.refreshData();
        }, 5000);
    },
    refreshJrbjsl: function () {
        var now = new moment();
        let filter = {
            StationId: 101101,
            StartTime: now.format('YYYY-MM-DD 00:00:00'),
            EndTime: now.add(1, 'days').format('YYYY-MM-DD 00:00:00'),
            MaxResultCount: 10,
            SkipCount: 0
        };
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmNotice/GetCount',
            type: 'POST',
            data: JSON.stringify(filter),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    $('#jrbjtz').text(data.Result);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function () {
            }
        });
    },
    refreshBjlj: function () {
        let self = this;
        var now = new moment();
        var getInput = {
            StartTime: now.format('YYYY-MM-DD 00:00:00'),
            EndTime: now.add(1, 'days').format('YYYY-MM-DD 00:00:00'),
            MaxResultCount: 10,
            SkipCount: 0,
            Sorting: "CreateTime desc"
        };
        $.ajax({
            showLoading: false,
            url: '../api/services/common/AlarmNotice/GetList',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    self.bjtzViewModel = ko.mapping.fromJS({ data: data.Result.Items });
                    if (self.hasBindBjtz) {
                        //$.each(data.Result.Items, function (i, m) {
                        //    let id = m.Id;
                        //    let existRow = false;
                        //    $.each(self.bjtzViewModel.data(), function (j, n) {
                        //        if (id == n.Id) {
                        //            existRow = true;
                        //        }
                        //    });
                        //    if (!existRow) {
                        //        self.bjtzViewModel.data.push(ko.mapping.fromJS(m));
                        //    }
                        //});
                        return;
                    }
                    self.hasBindBjtz = true;
                    let dom = document.getElementById('bjtz');
                    ko.applyBindings(self.bjtzViewModel, dom);

                    jQuery("#bjtz").slide({ mainCell: "#bjtz_inner", autoPlay: true, effect: "topMarquee", vis: 5, interTime: 50, trigger: "click" });
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function () {
            }
        });
    },
    initChart: function () {
        let self = this;
        var now = new moment();
        let filter = {
            "ParameterId": "502907691941892096",
            "StartTime": now.format('YYYY-MM-DD 00:00:00'),
            "EndTime": now.add(1, 'days').format('YYYY-MM-DD 00:00:00'),
            "Sorting": "asc",
            "TimeLevel": "realtime"
        };
        let d;
        $.ajax({
            async: false,
            showLoading: false,
            url: '../api/services/common/publicQueryData/GetAllListByLevel',
            type: 'POST',
            data: JSON.stringify(filter),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    d = data.Result
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });

        let option = {
            color: [
                '#16afcc'
            ],
            title: {
                text: '泵井水位',
                x: 'center',
                y: 'top',
                textAlign: 'left',
                top: '20px',
                textStyle: {
                    color: '#ffffff',
                    fontSize: '1.5rem'
                }
            },
            grid: {
                left: '20rem',
                right: '60rem',
                bottom: '30rem',
                top: '45rem',
                containLabel: true
            },
            tooltip: {
                trigger: 'axis',
                formatter: function (params, b, c) {
                    return params[0].data.Time + '<br/>泵井水位：' + params[0].data.Value + ' m';
                }
            },
            dataset: {
                dimensions: ['Time', 'Value'],
                source: d
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                axisLabel: {
                    formatter: function (value, index) {
                        if (value && value.length >= 10) {
                            return value.substr(11, 5);
                        }
                        return value;
                    },
                    textStyle: {
                        fontSize: '1.8rem',
                        color: "#A3C0DF" //X轴文字颜色
                    }
                },
                axisLine: {
                    show: true,
                    lineStyle: {
                        width: 3,
                        color: '#11417a'
                    }
                }

            },
            yAxis: {
                type: 'value',
                minInterval: 0.5,
                max: 5,
                axis: { show: true },
                axisLabel: {
                    formatter: '{value} m',
                    textStyle: {
                        fontSize: '1.8rem',
                        color: "#A3C0DF" //X轴文字颜色
                    }
                },
                axisLine: {
                    show: true,
                    lineStyle: {
                        width: 3,
                        color: '#11417a'
                    }
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: '#113763',
                        width: 1
                    },
                }
            },
            series: [
                {
                    type: 'line',
                    smooth: true,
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
                            toGlobalCoord: false,
                        }
                    },
                    markLine: self.getMarkLine()
                }
            ]
        };

        let chartDom = document.getElementById('zysj');
        self.chart = echarts.init(chartDom);
        self.chart.setOption(option);
    },
    initYdlChart: function () {
        let self = this;
        let option = {
            legend: {
                textStyle: {
                    color: '#fff'
                }
            },
            tooltip: {},
            animation: false,
            grid: {
                top: "30%",
                bottom: "15%",
                left: '10%',
                right: '5%',
                //top: "25%",
                //bottom: "10%"//也可设置left和right设置距离来控制图表的大小
            },
            xAxis: {
                data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月'],
                axisLine: {
                    show: true, //隐藏X轴轴线
                    lineStyle: {
                        color: '#11417a'
                    }
                },
                axisTick: {
                    show: false //隐藏X轴刻度
                },
                axisLabel: {
                    show: true,
                    margin: 14,
                    fontSize: 14,
                    textStyle: {
                        color: "#A3C0DF" //X轴文字颜色
                    }
                },
            },
            yAxis: [
                {
                    type: "value",
                    name: "单位：万度",
                    nameTextStyle: {
                        color: "#A3C0DF",
                        fontSize: 12,
                        padding: [0, 0, 5, -10], //name文字位置 对应 上右下左
                    },
                    position: 'left',
                    gridIndex: 0,
                    //min: 0,
                    //max: 100,
                    //interval: 25,
                    //splitNumber: 4,
                    splitLine: {
                        show: true,
                        lineStyle: {
                            color: '#113763',
                            width: 1
                        },
                    },
                    axisTick: {
                        show: false
                    },
                    axisLine: {
                        show: true,
                        lineStyle: {
                            color: '#11417a'
                        }
                    },
                    axisLabel: {
                        show: true,
                        margin: 10,
                        fontSize: 14,
                        textStyle: {
                            color: "#A3C0DF" //X轴文字颜色
                        }
                    },
                }
            ],
            series: [
                {
                    name: "用电量",
                    type: "line",
                    barWidth: 10,
                    yAxisIndex: 0,
                    data: [0.66, 1.23, 1.598, 2.145, 2.35, 2.24, 2.296, 2.909, 3.154],
                    itemStyle: {
                        color: '#24def3'
                    },
                    symbol: 'emptyCircle', // 几何圆
                    symbolSize: 10,
                    areaStyle: { // 区域填充样式
                        color: { // 填充的颜色 // 线性渐变，前四个参数分别是 x0, y0, x2, y2, 范围从 0 - 1，相当于在图形包围盒中的百分比，如果 globalCoord 为 `true`，则该四个值是绝对的像素位置
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                {
                                    offset: 0,
                                    color: '#25eaff', // 0% 处的颜色
                                },
                                {
                                    offset: 1,
                                    color: '#121f35' // 100% 处的颜色
                                }
                            ],
                            global: false, // 缺省为 false
                        }
                    }
                }
            ]
        };

        let chartDom = document.getElementById('ydl');
        self.myChart = echarts.init(chartDom);
        self.myChart.setOption(option);
    },
    getMarkLine: function () {
        let self = this;
        let result = {
            data: [
                { name: '上限值', yAxis: 4, lineStyle: { color: '#FF0000', fontSize: '1.4rem' } },
                { name: '下限值', yAxis: 0.4, lineStyle: { color: '#FF7804', fontSize: '1.4rem' } }
            ],
            label: {
                distance: [30, 10],
                formatter: $.format('{c} {0}\n{b}', self.unit || ''),
                textStyle: { align: 'center', fontSize: '1.4rem', color: '#72e7e2' }
            }
        };
        return result;
    }
};

var AlarmDisposalList = {
    permission: { "all": false, "idList": [] },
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

        $('#tabLayout8')._layout({
            border: false,
            fit: true
        });

        $('#northBox8')._panel({
            border: true,
            fit: true
        });

        $('#ui-form')._form();

        $('#StationId')._combobox({
            prompt: '请选择',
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
            }, loadFilter: function (data) {
                if (!self.permission.all && self.permission.idList.length > 0) {
                    let ret = [];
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
            }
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

        $('#CurrentStatus')._combobox({
            editable: false,
            panelHeight: 'auto',
            data: [
                { text: '待处理', value: '待处理' },
                { text: '处理中', value: '处理中' },
                { text: '已完成', value: '已完成' },
                { text: '未完成', value: '未完成' }
            ]
        });

        $('#AlarmReason')._combobox({
            editable: true,
            panelHeight: 'auto',
            data: [
                { text: '零配件故障', value: '零配件故障' },
                { text: '预处理系统故障', value: '预处理系统故障' },
                { text: '分析系统故障', value: '分析系统故障' },
                { text: '计量系统故障', value: '计量系统故障' },
                { text: '数采仪系统故障', value: '数采仪系统故障' },
                { text: '取样试剂系统故障', value: '取样试剂系统故障' }
            ]
        });

        $('#Measures')._combobox({
            editable: true,
            panelHeight: 'auto',
            data: [
                { text: '更换零配件', value: '更换零配件' },
                { text: '调试、恢复预处理系统', value: '调试、恢复预处理系统' },
                { text: '调试、恢复分析系统', value: '调试、恢复分析系统' },
                { text: '调试、恢复计量系统', value: '调试、恢复计量系统' },
                { text: '重启、调试、恢复数采仪系统', value: '重启、调试、恢复数采仪系统' },
                { text: '调试、恢复试剂取样系统', value: '调试、恢复试剂取样系统' }
            ]
        });


        let now = moment();
        let endTime = now.add(1, 'h').format('YYYY-MM-DD HH:mm:ss');
        let startTime = now.add(-1, 'month').format('YYYY-MM-DD HH:mm:ss');
        $('#StartTime8')._datebox({ height: 30, icons: [], value: startTime });
        $('#EndTime8')._datebox({ height: 30, icons: [], value: endTime });

        $('#btnReset8')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });

        $('#btnQuery8')._linkbutton({
            onClick: function () {
                self.load();
            }
        });

        $('#btnDisposal')._linkbutton({
            onClick: function () {
                self.disposal();
            }
        });

        $('#btnNotify')._linkbutton({
            onClick: function () {
                self.notify();
            }
        });

        $('#btnView')._linkbutton({
            onClick: function () {
                self.view();
            }
        });

        $('#btnArrival')._linkbutton({
            onClick: function () {
                self.arrival();
            }
        });

        $('#btnComplete')._linkbutton({
            onClick: function () {
                self.complete();
            }
        });

        $('#dgBjcz')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: false,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar4',
            pageSize: 20,
            sortName: 'Time',
            sortOrder: 'desc',
            loader: function (param, success, error) {
                var getInput = { StartTime: $('#StartTime8').datebox('getValue'), EndTime: $('#EndTime8').datebox('getValue'), StationId: '101101' };
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/AlarmProcess/GetList',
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
                { field: 'Title', title: '标题', width: 150, align: 'center' },
                { field: 'StationName', title: '场站', width: 160, align: 'left', },
                { field: 'ParameterName', title: '位号', width: 160, align: 'center', },
                { field: 'ParameterValue', title: '值', width: 150, align: 'center', formatter: self.getVal },
                { field: 'ReferenceValue', title: '参考值', width: 150, align: 'center', formatter: self.getVal },
                { field: 'CurrentStatus', title: '处理状态', width: 100, align: 'center', formatter: self.currentStatusFormatter },
                { field: 'Time', title: '报警时间', width: 180, align: 'center', sortable: true },
                { field: 'ArrivalTime', title: '到达现场时间', width: 180, align: 'center' },
                { field: 'ProcessedTime', title: '处理完成时间', width: 180, align: 'center' }
            ]]
        });

        $.initControls();
        $.hidePageLoading();
    },
    getQueryData: function (param) {
        let self = this;
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, Sorting: $.format('{0} {1}', param.sort, param.order) };
        $.extend(data, $('#mainForm').form('get'));
        if (!self.permission.all && self.permission.idList.length > 0) {
            data.StationIdList = self.permission.idList;
        }
        return data;
    },
    reload: function () {
        $('#dgBjcz').datagrid('reload');
    },
    load: function () {
        $('#dgBjcz').datagrid('load');
    },
    view: function () {
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('查看报警明细', 'AlarmProcessView.html?id=' + row.Id, null, null, 1200, 800);
    },
    reset: function () {
        $('#mainForm8').form('reset');
    },
    getTypeName: function (typeCode) {
        let self = this;
        let ret = null;
        $.each(self.typeData, function (i, m) {
            if (m.value == typeCode) {
                ret = m.text;
                return false;
            }
        });
        return ret;
    },
    getAlarmLevel: function (val, row, index) {
        let ret = '';
        switch (val) {
            case '1': ret = '一级'; break;
            case '2': ret = '二级'; break;
            case '3': ret = '三级'; break;
        }

        switch (row.AlarmType) {
            case 'OutOfUpperLimit': ret += '超上限'; break;
            case 'OutOfLowerLimit': ret += '超下限'; break;
            case 'ConstantValue': ret += '恒值'; break;
        }
        ret += '报警';
        return ret;
    },
    getVal: function (val, row, index) {
        if (val == null) {
            return '-';
        } else if (val == 0) {
            return val;
        } else {
            return val + ' ' + row.ParameterUnit
        }
    },
    arrival: function () {
        let self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('完成处理', 'ArrivalInfo.html?id=' + row.Id, function () { self.reload(); }, null, 1200, 800);
    },
    complete: function () {
        let self = this;
        var row = $('#dg').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.openPage('完成处理', 'CompletedInfo.html?id=' + row.Id, function () { self.reload(); }, null, 1200, 800);
    },
    currentStatusFormatter: function (value, row, index) {
        if (value == '待处理') {
            return '<span style=" display:inline-block;background-color:red;color:white;height:24px;line-height:24px;padding:0 5px;">待处理</span>';
        } else if (value == '处理中') {
            return '<span style=" display:inline-block;background-color:#0087fa;color:white;height:24px;line-height:24px;padding:0 5px;">处理中</span>';
        } else if (value == '已完成') {
            return '<span style=" display:inline-block;background-color:green;color:white;height:24px;line-height:24px;padding:0 5px;">已完成</span>';
        } else if (value == '未完成') {
            return '<span style=" display:inline-block;background-color:gray;color:white;height:24px;line-height:24px;padding:0 5px;">未完成</span>';
        }

    }, reload: function () {
        $('#dg').datagrid('reload');
    }
};


var vm = new Vue({
    el: '#qrcode',
    beforeCreate() {
        // this.init();
    },
    async created() {
        //$.openWindow('弹框',$('#qrcode'),800,600);
        this.init();
        this.initListener();
        await this.handleAutoLogin();
    },
    destroyed() {
        this.removeListener();
    },
    data: {
        login: true,
        trtcCalling: null,
        loginUserId: '',
        loginUserName: '',
        answerUserId: '20',
        answerUserName: '平台管理者',
        userSig: '',

        video: false,
        hangupText: '取消',
        connect: false, //是否接通
        userList: [{
            userId: '1001'
        }], //接通后赋值
        micStatus: true, //麦克风状态
        incomingCall: false, //接收者：是否来电了
        callTypeTxt: '语音', //接收者：接收的类型名称
        sponsor: '' //接收者：查看发送者userid
    },
    watch: {
        userList(new1, old1) {
            console.log('=====');
            if (this.video) {
                this.trtcCalling.startLocalView({
                    userID: this.userList[0].userId,
                    videoViewDomID: 'video' + this.userList[0].userId
                });
                this.$nextTick(() => {
                    this.trtcCalling.startRemoteView({
                        userID: this.userList[1].userId,
                        videoViewDomID: 'video' + this.userList[1].userId
                    });
                })
            }
            this.hangupText = '挂断';
            this.connect = true;
        }
    },
    methods: {
        init() {
            console.log('init');
            this.loginUserId = '1001';
            let loginUserName = '';
            this.loginUserName = loginUserName || '';
            const config = genTestUserSig(this.loginUserId);
            const sdkAppId = config.sdkAppId;
            this.userSig = config.userSig;
            let options = {
                SDKAppID: sdkAppId
            };
            this.trtcCalling = new TRTCCalling(options);
        },
        async handleAutoLogin() {
            if (!this.loginUserId) {
                return;
            }
            console.log('handleAutoLogin');
            //登录
            let promise = this.trtcCalling.login({
                userID: this.loginUserId,
                userSig: this.userSig
            });
            promise.then(() => {
                //success
                let promise = this.trtcCalling.setSelfInfo({
                    nickName: this.loginUserName,
                    avatar: 'https://oah5.zhhzz.cn/css/call/touxiang1.png'
                });
                promise.then(() => {
                    console.log('success');
                }).catch(error => {
                    console.log('setSelfInfo error:', error)
                });
            }).catch(error => {
                console.log('login error:', error)
            });
        },
        initListener() {
            var self = this;
            // 远端用户呼叫
            self.trtcCalling.on(TRTCCalling.EVENT.INVITED, this.handleNewInvitationReceived);
            // 远端用户接听
            self.trtcCalling.on(TRTCCalling.EVENT.USER_ACCEPT, this.handleUserAccept);
            // 远端用户拒绝
            self.trtcCalling.on(TRTCCalling.EVENT.REJECT, this.handleInviteeReject);
            // 用户进房
            self.trtcCalling.on(TRTCCalling.EVENT.USER_ENTER, this.handleUserEnter);
            //超时无应答
            self.trtcCalling.on(TRTCCalling.EVENT.NO_RESP, this.handleNoResponse);
            //打开关闭摄像头
            self.trtcCalling.on(TRTCCalling.EVENT.USER_VIDEO_AVAILABLE, this.handleUserVideoChange);
            //本次通话结束
            self.trtcCalling.on(TRTCCalling.EVENT.CALL_END, this.handleCallingEnd);
            //接收者 通话被取消
            self.trtcCalling.on(TRTCCalling.EVENT.CALLING_CANCEL, this.handleCallingCancel);
            //正在通话，忙线中
            self.trtcCalling.on(TRTCCalling.EVENT.LINE_BUSY, this.handleLineBusy);
            //作为被邀请方会收到，收到该回调说明本次通话超时未应答
            self.trtcCalling.on(TRTCCalling.EVENT.CALLING_TIMEOUT, this.handleCallingTimeout);
        },
        removeListener() {
            var self = this;
            // 远端用户呼叫
            self.trtcCalling.off(TRTCCalling.EVENT.INVITED, function () { });
            // 远端用户接听
            self.trtcCalling.off(TRTCCalling.EVENT.USER_ACCEPT, function () { });
            // 远端用户拒绝
            self.trtcCalling.off(TRTCCalling.EVENT.REJECT, function () { });
            // 用户进房
            self.trtcCalling.off(TRTCCalling.EVENT.USER_ENTER, function () { });
            //超时无应答
            self.trtcCalling.off(TRTCCalling.EVENT.NO_RESP, function () { });
            //打开关闭摄像头
            self.trtcCalling.off(TRTCCalling.EVENT.USER_VIDEO_AVAILABLE, function () { });
            //本次通话结束
            self.trtcCalling.off(TRTCCalling.EVENT.CALL_END, function () { });
            //接收者 通话被取消
            self.trtcCalling.off(TRTCCalling.EVENT.CALLING_CANCEL, function () { });
            //正在通话，忙线中
            self.trtcCalling.off(TRTCCalling.EVENT.LINE_BUSY, function () { });
            //作为被邀请方会收到，收到该回调说明本次通话超时未应答
            self.trtcCalling.off(TRTCCalling.EVENT.CALLING_TIMEOUT, function () { });
        },
        async handleNewInvitationReceived(payload) {
            console.log('接收者：请接听' + JSON.stringify(payload));
            if (payload.inviteData && payload.inviteData.callType == 2) {
                this.video = true;
                this.callTypeTxt = '视频';
            }
            else {
                this.video = false;
                this.callTypeTxt = '语音';
            }
            vm.incomingCall = true;
            $.openWindow('对话', $('#qrcode'), 800, 600);
        },
        handleUserAccept() {
            console.log('发送者：对方已接听');
        },
        handleInviteeReject() {
            console.log('发送者：对方拒绝接听');
            this.showMsgClose('对方拒绝接听');
        },
        handleUserEnter({
            userID
        }) {
            console.log('用户进房' + JSON.stringify({
                userID
            }));
            if (userID) {
                this.userList = [{ userId: '1001' }];
                this.userList.push({
                    userId: userID
                });
            }
        },
        handleNoResponse() {
            //超时无应答
            this.showMsgClose('对方无应答，请稍后再呼叫');
        },
        handleCallingTimeout() {
            //超时无应答
            this.showMsgClose('对方无应答，请稍后再呼叫');
        },
        handleUserVideoChange(payload) {
            //对方是否关闭摄像头
            console.log('是否关闭摄像头' + JSON.stringify(payload));
            console.log('是否关闭摄像头：' + payload.isVideoAvailable);
            if (!payload.isVideoAvailable) { //远端关闭摄像头
                this.btnSwitchToAudioCall();
            }
        },
        handleCallingEnd() {
            //本次通话结束
            if (this.connect) {
                this.showMsgClose('通话结束');
            }
        },
        handleCallingCancel() {
            //被取消
            console.log('被取消');
            this.showMsgClose('来电被取消了');
        },
        handleLineBusy() {
            //忙线中
            this.showMsgClose('对方在通话中');
        },
        showMsgClose(msg) {
            setTimeout(() => {
                this.connect = false;
                this.incomingCall = false;
            }, 500);
            if (msg) {
                //alert(msg);
                $.closeWindow('对话')
            }
        },
        //操作
        btnCallAudio() {
            this.login = false;
            this.video = false;
            // 可参考 Web/src/components/video-call/index.vue 或 Web/src/components/audio-call/index.vue
            this.trtcCalling.call({
                userID: this.answerUserId, //用户 ID
                type: this.video ? 2 : 1, //通话类型，0-未知， 1-语音通话，2-视频通话
                timeout: 60 //邀请超时时间, 单位 s(秒)
            });
        },
        btnCallVideo() {
            if (!this.loginUserId) {
                return;
            }
            this.login = false;
            this.video = true;
            // 可参考 Web/src/components/video-call/index.vue 或 Web/src/components/audio-call/index.vue
            this.trtcCalling.call({
                userID: this.answerUserId, //用户 ID
                type: this.video ? 2 : 1, //通话类型，0-未知， 1-语音通话，2-视频通话
                timeout: 60 //邀请超时时间, 单位 s(秒)
            });
        },
        btnOpenCamera() {
            //开启摄像头
            this.trtcCalling.openCamera();
        },
        btnCloseCamera() {
            //关闭摄像头
            this.trtcCalling.closeCamera();
        },
        btnMic() {
            //麦克风开启 关闭
            if (this.micStatus) {
                this.trtcCalling.setMicMute(true); // 关闭麦克风
                this.micStatus = false;
                $(event.currentTarget).children('.open').removeClass('open').addClass('close');
                $(event.currentTarget).children('.text').text('麦克风已关');
                mui.showToast('麦克风已关');
            } else {
                this.trtcCalling.setMicMute(false); // 开启麦克风
                this.micStatus = true;
                $(event.currentTarget).children('.close').removeClass('close').addClass('open');
                $(event.currentTarget).children('.text').text('麦克风已开');
                mui.showToast('麦克风已开');
            }
        },
        //发送者：取消拨打
        btnHangup: function () {
            this.trtcCalling.hangup();
            if (!this.connect) {
                this.showMsgClose('已取消');
            }
        },
        //接收者：接听
        btnAnswerHandleUserAccept: function () {
            this.trtcCalling.accept();
            this.connect = true;
        },
        //接收者：拒绝接听
        btnAnswerHandleInviteeReject: function () {
            this.trtcCalling.reject();
            this.showMsgClose('已拒绝');
        },
        // 视频通话切换语音通话
        btnSwitchToAudioCall: function () {
            //mui.showToast('切换为语音通话')
            this.trtcCalling.switchToAudioCall();
            this.video = false;
        },
        btnOpenDoor() {
            $.ajax({
                showLoading: true,
                url: '../api/services/common/remoteControl/RemoteOpenDoor',
                type: 'GET',
                data: {},
                contentType: 'application/json',
                success: function (data) {
                    if (data.Success) {
                        $.alert('提示', '开门成功', 'success');
                    } else {
                        $.alert('提示', data.Error.Message || '错误', 'error');
                    }
                },
                error: function () {
                }
            });
        }
    }
});