$.pageLoad(function () {
    Xigang.init();
});

let Xigang = {
    chart: null,
    myChart: null,
    parameterList: [],
    dict: {},
    init: function () {
        let self = this;
        self.initControls();
        self.initChart();
        self.initYdlChart();
        self.initDevice();
        self.load();
        $(window).resize(function () {
            self.chart.resize();
            self.myChart.resize();
        });
    },
    initControls: function () {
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

        $('.ui-tab-menu').click(function () {
            if ($(this).hasClass('ui-tab-menu-selected')) {
                return;
            }
            $('.ui-tab-menu').not($(this)).removeClass('ui-tab-menu-selected');
            $(this).addClass('ui-tab-menu-selected');
            let tabid = $(this).attr('tabid');
            $('.ui-tab-body-item').not($(tabid)).addClass('ui-hide');
            $(tabid).removeClass('ui-hide');
        });

        $('.ui-video-box').click(function () {
            let url = $(this).attr('url');
            let name = $(this).children('.ui-video-name').text();
            if (url) {
                $.openPage(name,url,null,null,1200,900);
            }
        });

        $('#bntDc').linkbutton({
            onClick: function () {
                let self = this;
                let dcrq = $('#dcrq').datebox('getValue');
                if (dcrq) {
                    let filter = { startExportDate: dcrq };
                    let queryParam = $.param(filter)
                    $('#downloader').attr('src', '../api/services/common/PublicQueryData/ExportPumpStationDailyReport?' + queryParam);
                }
            }
        });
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
                        let p = self.dict[n.ParameterId];
                        if (p && p.Value() != n.Value) {
                            p.Value(n.Text != null ? n.Text : (n.Value != null ? n.Value : '-'));
                            //p.t(n.Time);
                        }
                    });
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    initDevice: function () {
        let self = this;
        self.viewModel = ko.mapping.fromJS({ deviceGroupList: ControlledData });
        let dom = document.getElementById('deviceContent');
        ko.applyBindings(self.viewModel, dom);
        //点击远程控制
        $('#deviceContent').delegate('.ui-tag-operate-link', 'click', function (sender) {
            let parameterId = $(this).attr('key');
            let device = encodeURIComponent($(this).attr('device'));
            $.openPage('设备控制', $.format('DeviceControl.html?parameterId={0}&device={1}', parameterId, device), function (d) { }, null, 400, 360, true);
        });

        $.each(Xigang.viewModel.deviceGroupList(), function (i, m) {
            $.each(m.DeviceList(), function (j, n) {
                $.each(n.ParameterList(), function (k, p) {
                    self.parameterList.push(p.Id());
                    self.dict[p.Id()] = p;
                })
            });
        });

        //刷新数据
        self.refreshData();
        //定时5s一次刷新数据
        setInterval(function () {
            self.refreshData();
        }, 5000);
    },
    initChart: function () {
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
                right: '10%',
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
                    name: "单位：万m³",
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
                },
                {
                    type: "value",
                    name: "单位：kwh/m³",
                    nameTextStyle: {
                        color: "#A3C0DF",
                        fontSize: 12,
                        padding: [0, 0, 5, -10], //name文字位置 对应 上右下左
                    },
                    position: 'right',
                    alignTicks: false,
                    axisTick: {
                        show: false
                    },
                    axisLine: {
                        show: true
                    },
                    axisLabel: {
                        show: true,
                        margin: 10,
                        fontSize: 14,
                        textStyle: {
                            color: "#A3C0DF" //X轴文字颜色
                        }
                    }
                }
            ],
            series: [
                {
                    name: "提升水量",
                    type: "bar",
                    barWidth: 10,
                    yAxisIndex: 0,
                    itemStyle: {
                        normal: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                                offset: 0,
                                color: "#07ecd9"
                            },
                            {
                                offset: 1,
                                color: "#034881"
                            }
                            ])
                        }
                    },
                    data: [6.863, 13.054, 16.765, 20.85, 16.721, 19.189, 19.488, 23.144, 24.524],
                    z: 10,
                    zlevel: 0,
                    "label": {
                        "show": false,
                        "position": "top",
                        "distance": 10,
                        "fontSize": 14,
                        "color": "#01fff4"
                    }
                },
                //{
                //    // 分隔
                //    type: "pictorialBar",
                //    itemStyle: {
                //        normal: {
                //            color: "#0F375F"
                //        }
                //    },
                //    symbolRepeat: "fixed",
                //    symbolMargin: 6,
                //    symbol: "rect",
                //    symbolClip: true,
                //    symbolSize: [10, 2],
                //    symbolPosition: "start",
                //    symbolOffset: [0, -1],
                //    // symbolBoundingData: this.total,
                //    data: [6.863, 13.054, 16.765, 20.85, 16.721, 19.189, 19.488, 23.144, 24.524],
                //    width: 10,
                //    z: 0,
                //    zlevel: 1,
                //},
                {
                    name: "电单耗",
                    type: 'line',
                    color: '#356bf1',
                    yAxisIndex: 1,
                    data: [0.096, 0.094, 0.095, 0.103, 0.141, 0.117, 0.118, 0.126, 0.129],
                    z: 20,
                    zlevel: 10,
                }
            ]
        };

        let chartDom = document.getElementById('tssl');
        self.chart = echarts.init(chartDom);
        self.chart.setOption(option);
    }, initYdlChart: function () {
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
    }
};