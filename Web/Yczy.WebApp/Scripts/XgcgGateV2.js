$(function () {
    XgcgGate.init();
});

let XgcgGate = {
    dict: {},
    gsocket: null,
    gsocketTimeId: null,
    channels: null,
    init: function () {
        let self = this;
        self.load();
        $('.ui-btn-logout').click(function () {
            $.messager.confirm('确认', '确定退出系统?', function (r) {
                if (r) {
                    $.getJSON('../api/base/Logout', function () { });
                    setTimeout(function () {
                        location.href = '../Login.html';
                    }, 500);
                }
            });
        });

        $('.ui-station-control').window({
            width: 1080,
            height: 500,
            modal: true,
            closed: true,
            collapsible: false,
            minimizable: false,
            maximizable: false,
            cls: 'ui-popup-box',
            border: false,
            onClose: function () {
                let iframe = $(this).find('.ui-iframe');
                iframe.attr('src', 'about:blank');
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    load: function () {
        let self = this;
        let allStation = { AllStation: XgcgGateData.Rows };
        $.each(allStation.AllStation, function (i, n) {
            n.startControl = function () {
                let self = this;
                let id = '#' + self.Id();
                $(id).window('open');
                let iframe = $(id).find('.ui-iframe');
                let url = iframe.attr('key');
                iframe.attr('src', url);
            }
            n.closeWinddow = function () {
                let self = this;
                let id = '#' + self.Id();
                $(id).window('close');
                let iframe = $(id).find('.ui-iframe');
                iframe.attr('src', 'about:blank');
            }
            //设备操作
            $.each(n.DeviceList, function (j, m) {
                m.setMaxSizeEvent = function () {
                    let val = $(event.target).parent().find('.ui-station-tag-input').val();
                    let operationId = $(event.target).attr('key');
                    let self = this;
                    $.messager.confirm('确认', '确定设置开闸上限?', function (r) {
                        if (r) {
                            let postData = { ParameterOperationId: operationId, WriteValue: val };
                            console.log(postData);
                            $.ajax({
                                showLoading: true,
                                url: '../api/services/common/remoteControl/SimpleOperation',
                                type: 'POST',
                                contentType: 'application/json',
                                data: JSON.stringify(postData),
                                success: function (d) {
                                    if (d.Success) {
                                        $.alert('提示', d.Result.Message, 'info');
                                    } else {
                                        $.alert('错误', d.Result.Message, 'error');
                                    }
                                }
                            });
                        }
                    });
                }
                m.openGateEvent = function () {
                    let self = this;
                    $.messager.confirm('确认', '确定执行开闸?', function (r) {
                        if (r) {
                            let postData = { ParameterOperationId: self.OpenGate.OperationId(), WriteValue: self.OpenGate.WriteValue() };
                            console.log(postData);
                            $.ajax({
                                showLoading: true,
                                url: '../api/services/common/remoteControl/SimpleOperation',
                                type: 'POST',
                                contentType: 'application/json',
                                data: JSON.stringify(postData),
                                success: function (d) {
                                    if (d.Success) {
                                        $.alert('提示', d.Result.Message, 'info');
                                    } else {
                                        $.alert('错误', d.Result.Message, 'error');
                                    }
                                }
                            });
                        }
                    });
                }
                m.closeGateEvent = function () {
                    let self = this;
                    $.messager.confirm('确认', '确定执行关闸?', function (r) {
                        if (r) {
                            let postData = { ParameterOperationId: self.CloseGate.OperationId(), WriteValue: self.CloseGate.WriteValue() };
                            console.log(postData);
                            $.ajax({
                                showLoading: true,
                                url: '../api/services/common/remoteControl/SimpleOperation',
                                type: 'POST',
                                contentType: 'application/json',
                                data: JSON.stringify(postData),
                                success: function (d) {
                                    if (d.Success) {
                                        $.alert('提示', d.Result.Message, 'info');
                                    } else {
                                        $.alert('错误', d.Result.Message, 'error');
                                    }
                                }
                            });
                        }
                    });
                }
                m.stopGateEvent = function () {
                    let self = this;
                    $.messager.confirm('确认', '确定执行停闸?', function (r) {
                        if (r) {
                            let postData = { ParameterOperationId: self.StopGate.OperationId(), WriteValue: self.StopGate.WriteValue() };
                            console.log(postData);
                            $.ajax({
                                showLoading: true,
                                url: '../api/services/common/remoteControl/SimpleOperation',
                                type: 'POST',
                                contentType: 'application/json',
                                data: JSON.stringify(postData),
                                success: function (d) {
                                    if (d.Success) {
                                        $.alert('提示', d.Result.Message, 'info');
                                    } else {
                                        $.alert('错误', d.Result.Message, 'error');
                                    }
                                }
                            });
                        }
                    });

                }

                m.resetFaultEvent = function () {
                    let self = this;
                    $.messager.confirm('确认', '确定执行故障复位?', function (r) {
                        if (r) {
                            let postData = { ParameterOperationId: self.ResetFault.OperationId(), WriteValue: self.ResetFault.WriteValue() };
                            console.log(postData);
                            $.ajax({
                                showLoading: true,
                                url: '../api/services/common/remoteControl/SimpleOperation',
                                type: 'POST',
                                contentType: 'application/json',
                                data: JSON.stringify(postData),
                                success: function (d) {
                                    if (d.Success) {
                                        $.alert('提示', d.Result.Message, 'info');
                                    } else {
                                        $.alert('错误', d.Result.Message, 'error');
                                    }
                                }
                            });
                        }
                    });
                }
            });
        });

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

        if (self.id == null) {
            $.ajax({
                async: false,
                url: '../api/Ws/GetGuid'
                , type: 'GET'
                , success: function (d) {
                    if (d) {
                        self.id = d;
                    }
                }
            });
        }

        let result;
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
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B0333205K0T&channal=1&appname=xgx_hc_gq&net=line",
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
                    "OpenGate": {//开闸
                        "OperationId": "14",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "15",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "16",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "60",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "13",
                        "WriteValue": 50
                    },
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
                            "Id": "509646383393935360",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
                    "OpenGate": {//开闸
                        "OperationId": "18",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "19",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "20",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "61",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "17",
                        "WriteValue": 50
                    },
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
                            "Id": "509646582275248128",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
                    "OpenGate": {//开闸
                        "OperationId": "22",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "23",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "24",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "62",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "21",
                        "WriteValue": 50
                    },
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
                            "Id": "509646756850569216",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
                    "OpenGate": {//开闸
                        "OperationId": "26",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "27",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "28",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "63",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "25",
                        "WriteValue": 50
                    },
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
                            "Id": "509646956084203520",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU3P&channal=1&appname=xgx_hc_gq&net=4G",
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
                    "OpenGate": {//开闸
                        "OperationId": "2",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "3",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "4",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "57",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "1",
                        "WriteValue": 50
                    },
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
                            "Id": "509645654834941952",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
                    "OpenGate": {//开闸
                        "OperationId": "6",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "7",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "8",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "58",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "5",
                        "WriteValue": 50
                    },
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
                            "Id": "509645891683094528",
                            "TagName": "开闸上限",
                            "Unit": "%",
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
            "Id": "101102",
            "StructureName": "工业园",
            "SerialNumber": 10,
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU1F&channal=1&appname=xgx_hc_gq&net=line",
            "DeviceList": [
                {
                    "Id": "10110201",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509430401807290368",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509430553506877440",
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
                    "Id": "10110202",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "OpenGate": {//开闸
                        "OperationId": "10",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "11",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "12",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "59",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "73",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "522725908700860416",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509430948220243968",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509431209089175552",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "522726313765769216",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509431387678445568",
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
            "Id": "101104",
            "StructureName": "黄大塘",
            "SerialNumber": 10,
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU2Z&channal=1&appname=xgx_hc_gq&net=4G",
            "DeviceList": [
                {
                    "Id": "10110401",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509436078466404352",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509436241691938816",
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
                    "Id": "10110402",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "OpenGate": {//开闸
                        "OperationId": "30",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "31",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "32",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "64",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "74",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "522726605215371264",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509436610874576896",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509436811102261248",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "522726907083624448",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509436994225573888",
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
                    "Id": "10110403",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "OpenGate": {//开闸
                        "OperationId": "34",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "35",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "36",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "65",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "74",
                        "WriteValue": 50
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "75",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "522727703170912256",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509437619566940160",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509437832360759296",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "522728048034975744",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509438027123265536",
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
            "Id": "101105",
            "StructureName": "华坪",
            "SerialNumber": 10,
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU4N&channal=1&appname=xgx_hc_gq&net=4G",
            "DeviceList": [
                {
                    "Id": "10110501",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509438312948305920",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509438485216759808",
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
                    "Id": "10110502",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "OpenGate": {//开闸
                        "OperationId": "38",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "39",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "40",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "66",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "71",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "509771643510460416",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509438830898712576",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509438984808697856",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509772042837561344",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509439130644647936",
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
                    "Id": "10110503",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "OpenGate": {//开闸
                        "OperationId": "42",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "43",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "44",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "67",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "72",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "509772249306370048",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509439474497884160",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509439625559937024",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509772471390572544",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509439780262645760",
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
            "Id": "101106",
            "StructureName": "龙下",
            "SerialNumber": 10,
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU36&channal=1&appname=xgx_hc_gq&net=line",
            "DeviceList": [
                {
                    "Id": "10110601",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509440035754479616",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509440202268348416",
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
                    "Id": "10110602",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "OpenGate": {//开闸
                        "OperationId": "46",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "47",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "48",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "68",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "49",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "509440358065770496",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509440535480635392",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509440664317071360",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509647236897050624",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509440851177508864",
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
                    "Id": "10110603",
                    "DeviceName": "闸门2",
                    "SerialNumber": 40,
                    "OpenGate": {//开闸
                        "OperationId": "50",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "51",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "52",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "69",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "49",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "509441041800237056",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509441210507726848",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509441346965213184",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509647413003292672",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509441547088039936",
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
            "Id": "101107",
            "StructureName": "秀兴渡槽",
            "SerialNumber": 10,
            "VideoUrl": "http://live.zhhzz.cn/preview.html?device=M0110-B030121CU39&channal=1&appname=xgx_hc_gq&net=4G",
            "DeviceList": [
                {
                    "Id": "10110701",
                    "DeviceName": "1#液位计",
                    "SerialNumber": 10,
                    "TagList": [
                        {
                            "Id": "509441814814658560",
                            "TagName": "闸前水位",
                            "Unit": "m",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509441976467329024",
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
                    "Id": "10110702",
                    "DeviceName": "闸门1",
                    "SerialNumber": 30,
                    "OpenGate": {//开闸
                        "OperationId": "54",
                        "WriteValue": 1
                    },
                    "CloseGate": {//关闸
                        "OperationId": "55",
                        "WriteValue": 1
                    },
                    "StopGate": {//停闸
                        "OperationId": "56",
                        "WriteValue": 1
                    },
                    "ResetFault": {//故障复位
                        "OperationId": "70",
                        "WriteValue": 1
                    },
                    "SetMaxSize": {//设置开闸上限制
                        "OperationId": "53",
                        "WriteValue": 50
                    },
                    "TagList": [
                        {
                            "Id": "509442122924036096",
                            "TagName": "当前开度",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509442289505013760",
                            "TagName": "开关状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509442420006588416",
                            "TagName": "控制状态",
                            "Unit": "",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509647567810859008",
                            "TagName": "开闸上限",
                            "Unit": "%",
                            "Time": null,
                            "Value": null,
                            "Text": null,
                            "SerialNumber": null
                        },
                        {
                            "Id": "509442550277476352",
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
        }
    ],
    "Success": true,
    "Total": 1,
    "Tag": null,
    "ErrorCode": -1,
    "Message": "操作成功"
};