$(function () {
    DefaultPage.init();
});

let DefaultPage = {
    sid: null,
    init: function () {
        var username = $.cookie('RealName');
        if (!$.isNullOrEmpty(username)) {
            $('#txtUsername').menubutton({ text: username });
        }

        $('.ui-west-sidemenu').delegate('.ui-west-sidemenu-link', 'click', function () {
            $('.ui-west-sidemenu-link').not(this).removeClass('ui-west-sidemenu-link-selected');
            $(this).addClass('ui-west-sidemenu-link-selected');
            let index = $(this).parent().index();
            let menu = $('.ui-west-menu').eq(index);
            $('.ui-west-menu').not(menu).addClass('ui-hide');
            menu.removeClass('ui-hide');
            //如果有收缩，则展开二级菜单
            if ($('.ui-center-tool').hasClass('ui-center-tool-collapse')) {
                $('.ui-center-tool').addClass('ui-center-tool-expand');
                $('.ui-center-tool').removeClass('ui-center-tool-collapse');
                let p = $('#layout').layout('panel', 'west');
                p.panel('resize', { width: 200 });
                $('#layout').layout('resize');
            }
        });

        $('.ui-west-menu').delegate('.ui-west-menu-link', 'click', function () {
            $('.ui-west-menu-link').not(this).removeClass('ui-west-menu-link-selected');
            $(this).addClass('ui-west-menu-link-selected');
            let hash = '#' + $(this).text();
            location.hash = hash;
            let url = $(this).attr('url');
            if (url) {
                open(url);
            }
        });

        $('#pagination').pagination({
            showPageList: false,
            showPageInfo: false,
            showRefresh: false,
            buttons: $('#buttons')
        });

        $('.ui-north-msg-three').click(function () {
            open('AlarmNoticeList.html');
        });

        $('.ui-north-msg-two').click(function () {
            open('OfflineStation.html');
        });

        $('.ui-north-msg-one').click(function () {
            open('OfflineMonitoringPoint.html');
        });

        $('.ui-center-tool').click(function () {
            let p = $('#layout').layout('panel', 'west');
            if ($(this).hasClass('ui-center-tool-expand')) {
                $(this).removeClass('ui-center-tool-expand');
                $(this).addClass('ui-center-tool-collapse');
                p.panel('resize', { width: 45 });
            } else {
                $(this).addClass('ui-center-tool-expand');
                $(this).removeClass('ui-center-tool-collapse');
                p.panel('resize', { width: 200 });
            }
            $('#layout').layout('resize');
        });

        getCount();
        DefaultPage.sid = setInterval(getCount, 30000);
        time();
        WS.init();
    }
};

var t = null;
t = setTimeout(time, 1000);
function time() {
    clearTimeout(t);
    var showTime = document.getElementById('time');
    const date = new Date();
    const y = date.getFullYear();
    let m = date.getMonth() + 1;
    m = (m < 10 ? ('0' + m.toString()) : m);
    let d = date.getDate();
    d = (d < 10 ? ('0' + d.toString()) : d);
    let hour = date.getHours();
    hour = (hour < 10 ? ('0' + hour.toString()) : hour);
    let minutes = date.getMinutes();
    minutes = (minutes < 10 ? ('0' + minutes.toString()) : minutes);
    let seconds = date.getSeconds();
    seconds = (seconds < 10 ? ('0' + seconds.toString()) : seconds);

    showTime.innerHTML = `${y}-${m}-${d} ${hour}:${minutes}:${seconds}`
    t = setTimeout(time, 1000);
}

var isLoaded = false;
//重置sidemenu
function resizeWestPanel() {
    if (!isLoaded) {
        isLoaded = true;
        return;
    }
    $('#sm').sidemenu('resize');
}

//获取未读消息
function getUnreadMessageCount() {
    $.ajax({
        url: '../api/Message/GetUnreadMessageCount',
        type: 'GET',
        success: function (d) {
            if (d.Status == 0 && d.Rows > 0) {
                if (d.Rows > 99) {
                    d.Rows = '99+';
                }
                $('.ui-link-messagecount').removeClass('ui-hide').text(d.Rows);
            } else {
                $('.ui-link-messagecount').addClass('ui-hide');
            }
        }
    });
}

function menuHandler(item) {
    if (item.iconCls == 'ui-logout') {
        loginout();
    } else if (item.iconCls == 'ui-changePassword') {
        changePassword();
    } else if (item.iconCls == 'ui-profile') {
        editProfile();
    }
}

function changePassword() {
    $.openPage('修改密码', 'ChangePassword.html', null, null, 600, 300);
}

function editProfile() {
    $.openPage('修改个人资料', 'EditProfile.html', null, null, 600, 400);
}


//退出系统
function loginout() {
    $.messager.confirm('确认', '确定退出系统?', function (r) {
        if (r) {
            $.getJSON('../api/Base/Logout', function () { });
            setTimeout(function () {
                location.href = '../Login.html';
            }, 500);
        }
    });
}

//展开、 折叠菜单
function toggleMenu(sender) {
    var p = $('body').layout('panel', 'west');
    if ($(sender).hasClass('ui-link-expand')) {
        $(sender).removeClass('ui-link-expand');
        $(sender).addClass('ui-link-collapse');

        p.panel('resize', { width: 60 });
        $('body').layout('resize');
        toggleSidemenu();

        $('#txtSystemName').addClass('ui-hide');
        $('#imgLogo').removeClass('ui-hide');
        $('.ui-logoBox').width(60);
    } else {
        $(sender).removeClass('ui-link-collapse');
        $(sender).addClass('ui-link-expand');

        p.panel('resize', { width: 256 });
        $('body').layout('resize');
        toggleSidemenu();

        $('#txtSystemName').removeClass('ui-hide');
        $('#imgLogo').addClass('ui-hide');
        $('.ui-logoBox').width(256);
    }
}

function toggleSidemenu() {
    var opts = $('#sm').sidemenu('options');
    $('#sm').sidemenu(opts.collapsed ? 'expand' : 'collapse');
    opts = $('#sm').sidemenu('options');
    $('#sm').sidemenu('resize', {
        width: opts.collapsed ? 60 : 200
    })
}


var menuData = [{
    text: '仪器设备',
    iconCls: 'iconPng icon-device',
    roleCodeList: ['admin'],
    children: [{
        text: '设备管理',
        value: 'DeviceList.html'
    }]
}, {
    text: '监测预警',
    iconCls: 'iconPng icon-alert',
    roleCodeList: ['admin', 'wxy'],
    children: [{
        text: '实时预警',
        value: 'EarlyWarningMessageList.html'
    }, {
        text: '短信记录',
        value: 'EarlyWarningNoticeList.html'
    }, {
        text: '预警策略管理',
        value: 'EarlyWarningStrategyList.html'
    }, {
        text: '预警人员管理',
        value: 'EarlyWarningPersonnelList.html'
    }]
}, {
    text: '系统管理',
    iconCls: 'iconPng icon-system',
    roleCodeList: ['admin'],
    children: [{
        text: '用户管理',
        value: 'MerchantList.html'
    }, {
        text: '关于系统',
        value: 'AboutUs.html'
    }, {
        text: '消息管理',
        value: 'MessageList.html'
    }]
}];



function existItem(listA, listB) {
    var result = false;
    $.each(listA, function (i) {
        $.each(listB, function (j) {
            if (listA[i].toLowerCase() == listB[j].toLowerCase()) {
                result = true;
                return false
            }
        });
    });
    return result;
}

//打开页面
function open(url) {
    //$('#main').hideLoading();
    //$('#main').showLoading();
    if (url.indexOf('?') > -1) {
        url += '&_r=' + Math.random();
    } else {
        url += '?_r=' + Math.random();
    }
    $('#main').attr('src', url);
}

//打开主页
function showDesktop() {
    open('Desktop.html');
}

function loadComplete() {
    $('#main').hideLoading();
}

//修改密码
function savePassword() {
    $('#msg').text('');
    var oldPassword = $('#txtOldPassword').passwordbox('getValue');
    var newPassword = $('#txtNewPassword').passwordbox('getValue');
    var newPassword2 = $('#txtNewPassword2').passwordbox('getValue');
    if ($.isNullOrEmpty(oldPassword)) {
        $('#msg').text('原密码不可以为空');
        return;
    }
    if ($.isNullOrEmpty(newPassword)) {
        $('#msg').text('新密码不可以为空');
        return;
    }
    if (newPassword.length < 6 && newPassword.length > 30) {
        $('#msg').text('新密码长度不正确');
        return;
    }
    var reg = /^([a-z0-9\.\@\!\#\$\%\^\&\*\(\)\-\+]){6,30}$/i;
    if (!reg.test(newPassword)) {
        $('#msg').text('新密码仅含字母、数字和特殊符号');
        return;
    }
    if ($.isNullOrEmpty(newPassword2)) {
        $('#msg').text('确认新密码不可以为空');
        return;
    }
    if (newPassword != newPassword2) {
        $('#msg').text('两次输入的新密码不一致，请重新输入');
        return;
    }
    var postData = { OldPassword: encrypt(oldPassword), NewPassword: encrypt(newPassword) };
    $.ajax({
        url: '../api/sys/user/ChangePassword',
        type: 'POST',
        data: JSON.stringify(postData),
        contentType: 'application/json',
        success: function (d) {
            if (d.state == 1) {
                $.alert('提示', '操作成功！', 'info', function () {
                    closeChangePassword();
                });
            } else {
                $.alert('错误', d.message, 'error');
            }
        }
    });
}


function encrypt(text) {
    var key = "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCrUnbXhVhIdLHLeZnTTVEqyPWU\
                w52Jo7u5DahDZ9pa+JJinCyxbkZ7mnJWi1nPFLeIu9UDSNp4xjKNBzR6Yvfvf3vn\
                iriHf1CJ5EfJgPWTGIHx+1Tvh6xLhgOdNsE6UjZOYQcQ805RDRAN1B6yK2JyTYtF\
                6S7Sgj35SBEnaq0jQQIDAQAB";
    var encrypt = new JSEncrypt();
    encrypt.setPublicKey(key);
    text = encrypt.encrypt(text);
    data = encodeURI(text).replace(/\+/g, '%2B');
    return data;
}

//修改个人资料
function openEditUser() {
    $.ajax({
        url: '../api/sys/user/GetUserDetails',
        type: 'GET',
        success: function (d) {
            if (d.state == 1) {
                $('#userDetails').form('load', d.rows);
                $('#editUser').dialog('open');
            } else {
                $.alert('错误', d.message, 'error');
            }
        }
    });

}
function closeEditUser() {
    $('#editUser').dialog('close');
}

//上传成功
function uploadIndexSuccess(file, data) {
    if (data.state == 1) {
        $('#txtUnitFile').val("申报单位扫描件.pdf");
        $('#txtUnitFilePath').val(data.rows);
    }

}

function downloadFile() {
    var url = '../api/Login/Download?path={0}&filename={1}';
    var path = $('#txtUnitFilePath').val();
    var name = $('#txtUnitFile').val();
    url = $.format(url, path, encodeURIComponent(name));
    location.href = url;
    //$('#downloader').attr('src', url);
}

//输入数字
function inputNumber(self) {
    var value = $(self).val();
    $(self).val(value.replace(/[^\d]/g, ''));
}

//输入身份证
function inputIdCard(self) {
    var value = $(self).val();
    $(self).val(value.replace(/[^(\d|X)]/g, ''));
}

//编辑保存用户
function editUser() {
    $('#btnSaveUserDetails').linkbutton('disable');
    var postData = $('#userDetails').form('get');
    $.ajax({
        url: '../api/sys/user/SaveUserDetails',
        type: 'POST',
        data: JSON.stringify(postData),
        contentType: 'application/json',
        success: function (d) {
            $('#btnSaveUserDetails').linkbutton('enable');
            if (d.state == 1) {
                $.alert('提示', '保存成功！', 'info');
                closeEditUser();
            } else {
                $.alert('错误', d.message, 'error');
            }
        }
    });
}

//显示用户
function showUser() {

}

//打开消息中心
function openMessagePage() {
    open('MessageCenter.html');
}

function getCount() {
    $.ajax({
        url: '../api/services/common/loadData/GetOfflineCount',
        type: 'GET',
        success: function (d) {
            if (d.Success) {
                $('#lxjcd').text(d.Result.MonitoringPointCount);
                $('#lxzd').text(d.Result.StationCount);
                $('#bjtz').text(d.Result.UnconfirmedCount);
            }
        }
    });
}

let WS = {
    websocketId: null,
    channels: [],
    defaultChannel: ['AlarmNotice', 'CloseNotice'],
    init: function () {
        let self = this;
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
        //重新统计页面
        clearInterval(DefaultPage.sid);
        window.getCount();
        DefaultPage.sid = setInterval(window.getCount, 30000);
    }
};