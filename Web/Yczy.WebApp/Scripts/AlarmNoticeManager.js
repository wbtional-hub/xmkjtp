let WS = {
    websocketId: null,
    channels: [],
    defaultChannel: ['AlarmNotice', 'CloseNotice', 'Call'],
    stationId: null,
    enableCall: false,
    init: function (stationId, enableCall) {
        let self = this;
        self.stationId = stationId;
        if (enableCall) {
            self.enableCall = enableCall;
        }
        self.getGuid();
        let url = self.preConnect();
        if (!url) {
            return;
        }

        $('body').delegate('.ui-btn-confirm', 'click',
            function () {
                self.confirm();
            });

        if (self.gsocket) self.gsocket.close();
        self.gsocket = null;
        self.gsocket = new WebSocket(url);
        self.gsocket.onopen = function (e) {
            console.log('websocket connect');
            if ($.isArray(self.defaultChannel)) {
                $.each(self.defaultChannel, function (i, n) {
                    self.joinChannel(n);
                });
            }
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
                if (data.msg && data.msg.type == "notice" && data.msg.content) {
                    self.onnotice(data.msg.content);
                } else if (data.msg && data.msg.type == "close_notice" && data.msg.content) {
                    self.onclosenotice(data);
                } else if (data.msg && data.msg.type == "text" && data.msg.content) {
                    self.onmessage(data.msg.content);
                } else if (data.msg && data.msg.type == "call" && data.msg.content) {
                    self.startCall(self.enableCall, data.msg.content);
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
        self.refreshCount();
    }, preConnect: function () {
        let self = this;
        let result;
        $.ajax({
            async: false,
            url: '../api/Ws/PreConnect'
            , type: 'GET'
            , data: { websocketId: self.websocketId }
            , success: function (d) {
                if (d && d.code == 1) {
                    result = d.server;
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
    }, onnotice: function (data) {
        let self = this;
        self.refreshCount();
        //如果已显示弹框
        if (self.shower && self.shower.show) {
            self.loadNotice(self.ele, 1, function (elm, total) {
                if (total > 0) {
                    self.p.pagination('refresh', {
                        total: total,
                        pageNumber: 1
                    });
                } else {
                    self.shower.dialog('close')
                }
            });
            return;
        }

        //如果未显示弹框
        let html = $('.ui-notice').html();
        let ele = $(html);
        let header = $($('#tt').html());
        self.ele = ele;
        self.loadNotice(ele, 1, function (elm, total) {
            if (total < 1) {
                return;
            }
            self.shower = $.messager.show({
                bodyCls: 'ui-messager-body',
                height: 'auto',
                width: 360,
                title: '报警通知',
                msg: ele,
                timeout: 0,
                showType: 'slide',
                onClose: function () {
                    self.shower.show = false;
                    //2、如果标记不触发onClose，则返回不执行
                    if (self.shower.notTriggered) {
                        self.shower.notTriggered = false;
                        return;
                    }
                    self.send('CloseNotice', true, 'close_notice');
                    self.stopPlayWarn();
                }, onOpen: function () {
                }, onBeforeDestroy: function () {
                    self.p = null;
                }
            });
            self.shower.show = true;
            self.startPlayWarn();
            self.p = ele.find('.ui-pagination').pagination({
                total: total,
                pageSize: 1,
                pageNumber: 1,
                showPageList: false,
                showPageInfo: false,
                showRefresh: false,
                afterPageText: "共{pages}条",
                onSelectPage: function (pageNumber, pageSize) {
                    self.loadNotice(ele, pageNumber, function (e, t) { });
                }
            });
        });
    }, onclosenotice: function (data) {
        let self = this;
        if (data.sender == self.websocketId) {
            return;
        } else {
            //1、系统自动关闭报警，标记不触发onClose
            self.shower.notTriggered = true;
            self.shower.panel('close');
            self.stopPlayWarn();
        }
    }, onmessage: function (msg) {
        let self = this;
    }, joinChannel: function (chan) {
        var self = this;
        $.ajax({
            async: false,
            url: '../api/Ws/SubscrChannel'
            , type: 'POST'
            , data: JSON.stringify({ Websocketid: self.websocketId, Channel: chan })
            , contentType: 'application/json'
            , success: function (d) {
                if (d && d.code == 1) {
                    return true;
                } else {
                    return false;
                }
            }
        });
    }, getGuid: function () {
        var self = this;
        var websocketId = $.cookie('websocketId');
        if (!websocketId) {
            $.ajax({
                async: false,
                url: '../api/Ws/GetGuid'
                , type: 'GET'
                , success: function (d) {
                    if (d) {
                        self.websocketId = d;
                        $.cookie('websocketId', d);
                    }
                }
            });
        } else {
            self.websocketId = websocketId;
        }
    }, send: function (chan, data, msgType) {
        let self = this;
        let message = {
            type: 'chanmsg'
            , sender: self.websocketId
            , senderNick: ''
            , chan: chan
            , msg: {
                type: msgType
                , content: data
            }
        };
        $.ajax({
            async: false,
            url: '../api/Ws/SendChanMessage'
            , type: 'POST'
            , data: JSON.stringify({ SenderClientId: self.websocketId, Chan: chan, Message: message })
            , contentType: 'application/json'
            , success: function (d) {
                if (d && d.code == 1) {
                    return true;
                } else {
                    return false;
                }
            }
        });
    }, startPlayWarn: function () {
        let audioPlayer = document.getElementById('audioPlayer');
        if (audioPlayer.paused && audioPlayer.currentTime == 0) {
            audioPlayer.play();
        } else if (audioPlayer.paused && audioPlayer.currentTime > 0) {
            audioPlayer.currentTime = 0;
            audioPlayer.play();
        } else {
            audioPlayer.currentTime = 0;
            audioPlayer.play();
        }
    }, stopPlayWarn: function () {
        let audioPlayer = document.getElementById('audioPlayer');
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
    }, showNoticeDetail: function (elm, data) {
        elm.find('.ui-notice-title>span').text(data.Title);
        elm.find('.ui-notice-value').text(data.ParameterValue);
        elm.find('.ui-notice-unit').text(data.ParameterUnit);
        elm.find('.ui-notice-tag').text(data.ParameterName);
        if ($.isNullOrEmpty(data.ReferenceValue)) {
            elm.find('.ui-notice-refvalue').text('');
            elm.find('.ui-notice-ref').addClass('ui-hide');
        } else {
            elm.find('.ui-notice-refvalue').text(data.ReferenceValue);
            elm.find('.ui-notice-ref').removeClass('ui-hide');
        }
        elm.find('.ui-notice-station').text(data.StationName);
        elm.find('.ui-notice-time').text(data.Time);
    }, loadNotice: function (elm, pageNumber, fn) {
        let self = this;
        let postData = { IsConfirmed: false, Sorting: 'time desc', MaxResultCount: 1, SkipCount: (pageNumber - 1) };
        $.ajax({
            url: '../api/services/common/alarmNotice/GetList',
            type: "POST",
            contentType: 'application/json',
            data: JSON.stringify(postData),
            success: function (d) {
                if (d.Result.TotalCount > 0) {
                    let detail = d.Result.Items[0];
                    self.showNoticeDetail(elm, detail);
                }
                fn(elm, d.Result.TotalCount);
            }
        });
    }, confirm: function () {
        let self = this;
        $.ajax({
            url: '../api/services/common/AlarmNotice/ConfirmAllData',
            type: 'GET',
            success: function () {
                $.show('操作成功');
                self.shower.panel('close');
                self.refreshCount();
            }
        });
    }, refreshCount: function () {
        let self = this;
        //重新统计页面
        if (self.sid) {
            clearInterval(self.sid);
        }
        self.getCount();
        self.sid = setInterval(function () { self.getCount(); }, 30000);
    }, getCount: function () {
        let self = this;
        $.ajax({
            url: '../api/services/common/loadData/GetUnconfirmedCount?stationId=' + self.stationId,
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    $('#wqrbjtz').text(d.Result.UnconfirmedCount);
                }
            }
        });
    }, startCall: function (enableCall, url) {
        if (enableCall) {
            $.openPage('门禁对讲', decodeURIComponent(url), null, null, '630', '384');
        }
    }
};