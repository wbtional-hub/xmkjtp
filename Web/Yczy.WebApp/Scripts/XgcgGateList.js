$(function () {
    GateStation.init();
});

let GateStation = {
    dict: {},
    gsocket: null,
    gsocketTimeId: null,
    channels: null,

    init: function () {
        let self = this;
        self.load();

        $.initControls();
        $.hidePageLoading();
    },
    load: function () {
        let self = this;
        let allStation = { AllStation: XgcgGateData.Rows };
        self.viewModel = ko.mapping.fromJS(allStation);
        self.addComputedProperty(self.viewModel);
        //加载站点
        ko.applyBindings(self.viewModel);
        self.initTagDict();
        self.refresh();
    }, refresh: function () {
        let self = this;
        let url = self.preConnect();
        if (!url) {
            return;
        }
        if (self.gsocket) self.gsocket.close();
        self.gsocket = null;
        self.gsocket = new WebSocket(url);
        self.gsocket.onopen = function (e) {
            console.log('websocket connect');
            $.each(XgcgGateData.Rows, function (i, n) {
                self.joinChannel(n.Id);
                console.log('joinChannel', n.Id);
            });
        };
        self.gsocket.onclose = function (e) {
            console.log('websocket disconnect');
            self.gsocket = null;
            clearTimeout(self.gsocketTimeId);
            self.gsocketTimeId = setTimeout(function () {
                self.refresh();
            }, 5000);
        };
        self.gsocket.onmessage = function (e) {
            try {
                let data = JSON.parse(e.data);
                if (data.msg && data.msg.type == "text" && $.isArray(data.msg.content)) {
                    self.onmessage(data.msg.content);
                }
            } catch (e) {
                console.log(e);
                return;
            }
        };
        self.gsocket.onerror = function (e) {
            console.log('websocket error');
            self.gsocket = null;
            clearTimeout(self.gsocketTimeId);
            self.gsocketTimeId = setTimeout(function () {
                self.refresh();
            }, 5000);
        };

    }, preConnect: function () {
        let self = this;
        let result;
        let websocketId = $.cookie('websocketId');
        if (!$.isNullOrEmpty(websocketId)) {
            self.id = websocketId;
        } else {
            $.ajax({
                async: false,
                url: '../api/Ws/GetGuid'
                , type: 'GET'
                , success: function (d) {
                    if (d) {
                        self.id = d;
                        $.cookie('websocketId', d);
                    }
                }
            });
        }
        $.ajax({
            async: false,
            url: '../api/Ws/PreConnect'
            , type: 'GET'
            , data: { websocketId: self.id }
            , success: function (d) {
                if (d && d.code == 1) {
                    self.id = d.websocketId;
                    result = d.server.replace('10.168.10.208', '223.83.74.66');
                }
            }
        });
        return result;
    }, getChannels: function () {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/Ws/GetChannels'
            , type: 'GET'
            , success: function (d) {
                if (d && d.code == 1) {
                    self.channels = d.channels;
                }
            }
        });
    }, onmessage: function (msg) {
        var self = this;
        let firstTag = true;
        $.each(msg, function (i, n) {
            let tag = self.dict[n.ParameterId];
            if (tag) {
                if (firstTag && n.Time != null) {
                    firstTag = false;
                    tag.stationTime(n.Time.substring(0, 19));
                }
                tag.Text(n.Text);
                tag.Value(n.Value);
                tag.Time(n.Time.substring(0, 19));
            }
        });
    }, joinChannel: function (chan) {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/Ws/SubscrChannel'
            , type: 'POST'
            , data: JSON.stringify({ Websocketid: self.id, Channel: chan })
            , contentType: 'application/json'
            , success: function (d) {
                if (d && d.code == 1) {
                    return true;
                } else {
                    return false;
                }
            }
        });
    }, initTagDict: function () {
        let self = this;
        $.each(self.viewModel.AllStation(), function (i, n) {
            $.each(n.DeviceList(), function (j, m) {
                $.each(m.TagList(), function (k, l) {
                    //设置tag的stationTime
                    l.stationTime = n.Time;
                    self.dict[l.Id()] = l;
                });
            });
        });
    }, addComputedProperty: function (vm) {
        //vm.AllStation()[0].DeviceList()[0].TagList()
        $.each(vm.AllStation(), function (i, a) {
            $.each(a.DeviceList(), function (j, b) {
                $.each(b.TagList(), function (k, c) {
                    let current = c;
                    c.tagClass = ko.pureComputed({
                        read: function () {
                            let tagName = this.TagName();
                            let tagValue = this.Value();
                            if (tagName == '开关状态' && tagValue == 0) {
                                return 'ui-station-tag-0';
                            } else if (tagName == '开关状态' && (tagValue == 1 || tagValue == 2)) {
                                return 'ui-station-tag-1';
                            } else if (tagName == '控制状态' && tagValue != null) {
                                return 'ui-station-tag-normal';
                            } else if (tagName == '故障状态' && tagValue == 0) {
                                return 'ui-station-tag-normal';
                            } else if (tagName == '故障状态' && tagValue == 1) {
                                return 'ui-station-tag-3';
                            }
                            return '';
                        },
                        owner: current
                    });

                    c.startOperation = function (data, obj) {
                        let self = this;
                        let station = $(obj.target).attr('station');
                        let device = $(obj.target).attr('device');
                        let tagName = data.TagName();
                        let title = tagName + '-' + device + '-' + station;
                        $.openPage(title, $.format('DeviceControl.html?parameterId={0}&device={1}', data.Id(), device), function (d) { }, null, 400, 360, true);
                    }
                });
            });
        });

    }

};

let XgcgGateData = {
    "Rows": [
        {
            "Id": "101103",
            "StructureName": "管理站",
            "SerialNumber": 2,
            "DeviceList": [
                {
                    "Id": "10110301",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509431933109932032",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110302",
                    "DeviceName": "闸门1",
                    "SerialNumber": 20,
                    "TagList": [
                        {
                            "Id": "509432122826690560",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509432409310236672",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509432597726760960",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509432792380215296",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110303",
                    "DeviceName": "闸门2",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "509432989290205184",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509433215027646464",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509433416803028992",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509433603080458240",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110304",
                    "DeviceName": "闸门3",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "509433794256834560",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509434016148099072",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509434211392950272",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509434383187447808",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110305",
                    "DeviceName": "闸门4",
                    "SerialNumber": 40,
                    "TagList": [
                        {
                            "Id": "509434573952782336",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509434804203294720",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509435556967616512",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509435735808544768",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": null
        },
        {
            "Id": "101101",
            "StructureName": "店下",
            "SerialNumber": 10,
            "DeviceList": [
                {
                    "Id": "10110101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509416072923975680",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509419925182484480",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110102",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "509416666606735360",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509417152764317696",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509419381936230400",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509420207685636096",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "10110104",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "TagList": [
                        {
                            "Id": "509428113868984320",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509429141267943424",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509429425587228672",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509429639798722560",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": null
        },
        {
            "Id": "4001",
            "StructureName": "黄大塘",
            "SerialNumber": 20,
            "DeviceList": [
                {
                    "Id": "400101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "40010101",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": -0.01,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "40010102",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "400103",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "40010302",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "40010303",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "40010304",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "400104",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "TagList": [
                        {
                            "Id": "40010402",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 2.0,
                            "Text": "开启",
                            "SerialNumber": null
                        },
                        {
                            "Id": "40010403",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "40010404",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": "2023-11-06 22:41:20"
        },
        {
            "Id": "2001",
            "StructureName": "工业园",
            "SerialNumber": 40,
            "DeviceList": [
                {
                    "Id": "200101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "20010101",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.01,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "20010102",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "200103",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "20010302",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 2.0,
                            "Text": "开启",
                            "SerialNumber": null
                        },
                        {
                            "Id": "20010303",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "20010304",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": "2023-11-06 22:41:20"
        },
        {
            "Id": "5001",
            "StructureName": "华坪",
            "SerialNumber": 50,
            "DeviceList": [
                {
                    "Id": "500101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "50010101",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": -0.01,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "50010102",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "500103",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "50010302",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "50010303",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "50010304",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "无",
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "500104",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "TagList": [
                        {
                            "Id": "50010402",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "50010403",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "50010404",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "无",
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": "2023-11-06 22:41:20"
        },
        {
            "Id": "6001",
            "StructureName": "龙下",
            "SerialNumber": 60,
            "DeviceList": [
                {
                    "Id": "600101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "60010101",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": -0.5,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010102",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "600103",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "60010301",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010302",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010303",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010304",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "600104",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "TagList": [
                        {
                            "Id": "60010401",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010402",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010403",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "60010404",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": "2023-11-06 22:41:20"
        },
        {
            "Id": "7001",
            "StructureName": "秀兴渡槽",
            "SerialNumber": 70,
            "DeviceList": [
                {
                    "Id": "700101",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "70010101",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "70010102",
                            "TagName": "闸后水位",
                            "Unit": "m",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        }
                    ]
                },
                {
                    "Id": "700103",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "TagList": [
                        {
                            "Id": "70010301",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "70010302",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 0.0,
                            "Text": "关到位",
                            "SerialNumber": null
                        },
                        {
                            "Id": "70010303",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "远程",
                            "SerialNumber": null
                        },
                        {
                            "Id": "70010304",
                            "TagName": "故障状态",
                            "Unit": "",
                            "Time": "2023-11-06 22:41:20",
                            "Value": 1.0,
                            "Text": "过载",
                            "SerialNumber": null
                        }
                    ]
                }
            ],
            "Time": "2023-11-06 22:41:20"
        }
    ],
    "Success": true,
    "Total": 1,
    "Tag": null,
    "ErrorCode": -1,
    "Message": "操作成功"
};