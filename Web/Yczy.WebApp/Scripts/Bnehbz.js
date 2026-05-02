$.pageLoad(function () {
    Bnehbz.init();
});

let Bnehbz = {
    chart: null,
    myChart: null,
    parameterList: [],
    dict: {},
    stationId: '102103',
    levelParameterId: '512266101690863616',
    highLevel: 2.7,
    lowLevel: 0.6,
    realtimeData: {
        data: [
            { Id: "512274499362754560", Name: "今日提升水量", Text: null, Value: null, Time: null, Unit: "m³" },
            { Id: "512273832208371712", Name: "今日用电量", Text: null, Value: null, Time: null, Unit: "kW·h" },
            { Id: "512266101690863616", Name: "泵井水位", Text: null, Value: null, Time: null, Unit: "m" },
            { Id: "512274269942714368", Name: "昨日提升水量", Text: null, Value: null, Time: null, Unit: "m³" },
            { Id: "512273594940788736", Name: "昨日用电量", Text: null, Value: null, Time: null, Unit: "mm" },
            { Id: "512271667326750720", Name: "出水瞬时流量", Text: null, Value: null, Time: null, Unit: "m³/h" }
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
        WS.init(self.stationId);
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
                $('#dg').datagrid('resize');
            } else if (tabid == '#t6') {
                $('#dgCzjl,#dgKmjl').datagrid('resize');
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
                let dcrq = $('#txtCurrentDate').datebox('getValue');
                if (dcrq) {
                    let filter = { startExportDate: dcrq, stationId: self.stationId };
                    let queryParam = $.param(filter)
                    $('#downloader').attr('src', '../api/services/common/PublicQueryData/ExportPumpStationDailyReport?' + queryParam);
                }
            }
        });

        $('#btnQuery')._linkbutton({
            onClick: function () {
                $('#dg').datagrid('load');
            }
        });

        $('#btnQueryCzjl')._linkbutton({
            onClick: function () {
                $('#dgCzjl').datagrid('load');
            }
        });

        $('#btnQueryKmjl')._linkbutton({
            onClick: function () {
                $('#dgKmjl').datagrid('load');
            }
        });

        var now = new moment();
        $('#txtCurrentDate,#txtCurrentDate2,#txtCurrentDate3')._datebox({ width: 200, height: 30, icons: [], value: now.format('YYYY-MM-DD') });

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
                //var getInput = self.getQueryData(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/publicQueryData/GetPumpStationDailyReport',
                    type: 'GET',
                    data: { startExportDate: $('#txtCurrentDate').datebox('getValue'), stationId: self.stationId },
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
                { field: 'Time', title: '时间', width: 80, rowspan: 2, align: 'center' },
                { title: '出水流量', colspan: 2 },
                { title: '水位', colspan: 1 },
                { title: '用电', colspan: 1 },
                //{ title: '自用水', colspan: 1 },
                //{ title: '雨量计', colspan: 2 },
                { title: '1#格栅', colspan: 2 },
                //{ title: '2#格栅', colspan: 2 },
                //{ title: '除臭设备', colspan: 2 },
                { title: '1#潜污泵', colspan: 3 },
                { title: '2#潜污泵', colspan: 3 },
                { title: '3#潜污泵', colspan: 3 },
                { title: '4#潜污泵', colspan: 3 },
                { title: '5#潜污泵', colspan: 3 }
            ], [
                { field: 'Ljll', title: '累计流量(m³)', width: 100, align: 'center' },
                { field: 'Ssll', title: '瞬时流量(m³/h)', width: 120, align: 'center' },
                /*{ field: 'Gsqsw', title: '格栅前水位(m)', width: 100, align: 'center' },*/
                { field: 'Bksw', title: '泵井水位(m)', width: 100, align: 'center' },
                /*{ field: 'Jljsw', title: '截流井水位(m)', width: 100, align: 'center',hide:true },*/
                { field: 'Ydl', title: '总用电量(kW·h)', width: 120, align: 'center' },
                //{ field: 'Zysljll', title: '自用水量(m³)', width: 100, align: 'center' },
                //{ field: 'Xsyl', title: '小时雨量(mm)', width: 100, align: 'center' },
                //{ field: 'Ljyl', title: '今日雨量(mm)', width: 100, align: 'center' },
                { field: 'Gsyxzt1', title: '运行状态', width: 80, align: 'center' },
                { field: 'Gsyxsj1', title: '累计运行时间(h)', width: 130, align: 'center' },
                //{ field: 'Gsyxzt2', title: '运行状态', width: 80, align: 'center' },
                //{ field: 'Gsyxsj2', title: '累计运行时间(h)', width: 130, align: 'center' },
                // { field: 'Ccyxzt', title: '运行状态', width: 80, align: 'center' },
                //{ field: 'Ccyxsj', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxzt1', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj1', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl1', title: '电流(A)', width: 100, align: 'center' },
                { field: 'Sbyxzt2', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj2', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl2', title: '电流(A)', width: 100, align: 'center' },
                { field: 'Sbyxzt3', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj3', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl3', title: '电流(A)', width: 100, align: 'center' },

                { field: 'Sbyxzt4', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj4', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl4', title: '电流(A)', width: 100, align: 'center' },

                { field: 'Sbyxzt5', title: '运行状态', width: 80, align: 'center' },
                { field: 'Sbyxsj5', title: '累计运行时间(h)', width: 130, align: 'center' },
                { field: 'Sbyxdl5', title: '电流(A)', width: 100, align: 'center' },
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
            pageSize: 50,
            loader: function (param, success, error) {
                var getInput = self.getQueryData(param);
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

        $('#dgKmjl')._datagrid({
            fit: true,
            rownumbers: true,
            pagination: true,
            fitColumns: true,
            striped: true,
            singleSelect: true,
            toolbar: '#toolbar3',
            idField: 'Id',
            loader: function (param, success, error) {
                var getInput = self.getQueryData2(param);
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/openDoorRecord/GetList',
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
                { field: 'EventTime', title: '开门时间', width: 100, align: 'center' },
                { field: 'EmpId', title: '人员ID', width: 100, align: 'center' },
                { field: 'EmpName', title: '姓名', width: 100, align: 'center' },
                { field: 'DevName', title: '操作原因', width: 180, align: 'center' },
                { field: 'EventTypeName', title: '事件类型', width: 180, align: 'center' },
                { field: 'CaptureImageUrl', title: '抓拍', width: 120, align: 'center' },
            ]]
        });

        $.initControls();
    },
    getQueryData: function (param) {
        let self = this;
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows, StationId: self.stationId };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
        $.extend(data, { StartTime: $('#txtCurrentDate2').datebox('getValue') });
        return data;
    },
    getQueryData2: function (param) {
        var data = { MaxResultCount: param.rows, SkipCount: (param.page - 1) * param.rows };
        if (!$.isNullOrEmpty(param.sort)) {
            data.Sorting = param.sort + ' ' + param.order;
        }
        $.extend(data, { StartTime: $('#txtCurrentDate3').datebox('getValue') });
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

        $.each(Bnehbz.viewModel.DeviceList(), function (i, m) {
            $.each(m.TagList(), function (k, p) {
                self.parameterList.push(p.Id());
                self.dict[p.Id()] = p;
            });
        });

        //电力工况
        self.viewModel2 = ko.mapping.fromJS(DLGK);
        let dom2 = document.getElementById('t3');
        ko.applyBindings(self.viewModel2, dom2);

        $.each(Bnehbz.viewModel2.DeviceList(), function (i, m) {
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
        let self = this;
        var now = new moment();
        let filter = {
            StationId: self.stationId,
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
            StationId: self.stationId,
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
            "ParameterId": self.levelParameterId,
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
                    fontSize: '3rem'
                }
            },
            grid: {
                left: '20rem',
                right: '60rem',
                bottom: '30rem',
                top: '90rem',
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
                max: 3,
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
                { name: '上限值', yAxis: self.highLevel, lineStyle: { color: '#FF0000', fontSize: '1.4rem' } },
                { name: '下限值', yAxis: self.lowLevel, lineStyle: { color: '#FF7804', fontSize: '1.4rem' } }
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