$(function () {
    init();
});

function init() {
    document.getElementById("main").onload = loadComplete;
    $('#body')._layout({
        fit: true,
        border: false
    });
    var username = $.cookie('RealName');
    if (!$.isNullOrEmpty(username)) {
        $('#txtUsername')._menubutton({ text: username });
    }
    var mData = getMenuData();
    $('#sm')._sidemenu({
        data: mData,
        fit: true,
        border: false,
        multiple: false,
        onSelect: function (item) {
            if (item != null && !$.isNullOrEmpty(item.value)) {
                open(item.value);
            }
        }
    });

    $('#breadcrumb').delegate('.ui-breadcrumb-link-first', 'click', function () {
        showDesktop();
    });

    $.initControls();
    $.hidePageLoading();
}

//重置侧栏菜单
function resizeSidemenu(width, height) {
    if ($('#sm').data('sidemenu')) {
        $('#sm').sidemenu('resize', width, height);
    }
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
            $.getJSON('../api/base/Logout', function () { });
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

        p.panel('resize', { width: 208 });
        $('body').layout('resize');
        toggleSidemenu();

        $('#txtSystemName').removeClass('ui-hide');
        $('#imgLogo').addClass('ui-hide');
        $('.ui-logoBox').width(208);
    }
}

function toggleSidemenu() {
    var opts = $('#sm').sidemenu('options');
    $('#sm').sidemenu(opts.collapsed ? 'expand' : 'collapse');
    opts = $('#sm').sidemenu('options');
    $('#sm').sidemenu('resize', {
        width: opts.collapsed ? 60 : 208
    })
}

var menuData = [{
    text: '调度中心',
    iconCls: 'iconPng icon-device',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '泵站水厂',
        value: 'WaterSupplyStation.html'
    }, {
        text: '压力监测点',
        value: 'MonitoringPoint.html?TypeName=压力点'
    }, {
        text: '水质监测点',
        value: 'MonitoringPoint.html?TypeName=水质点'
    }, {
        text: '流量监测点',
        value: 'MonitoringPoint.html?TypeName=大用户'
    }]
}, {
    text: '基础数据',
    iconCls: 'iconPng icon-workorder',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '场站管理',
        value: 'StationList.html'
    }, {
        text: '构筑物管理',
        value: 'StructureList.html'
    }, {
        text: '设备管理',
        value: 'DeviceTypeList.html'
    }, {
        text: '参数管理',
        value: 'ParameterTypeList.html'
    }, {
        text: '解析值规则',
        value: 'ParseValueRuleList.html'
    }, {
        text: '解析文本规则',
        value: 'ParseTextRuleList.html'
    }, {
        text: '采集设备管理',
        value: 'AcquisitionDeviceList.html'
    }, {
        text: '数据同步',
        value: 'DataSync.html'
    }, {
        text: '场站位号管理',
        value: 'SensorParameterList.html'
    }]
}, {
    text: '监测数据',
    iconCls: 'iconPng icon-device',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '水质和去除量',
        value: 'WaterVolumeAndQualityList.html'
    }, {
        text: '水库',
        value: 'StationRealtimeData.html?Code=102301'
    }, {
        text: '原水泵站',
        value: 'StationRealtimeData.html?Code=10X1'
    }, {
        text: '水厂',
        value: 'StationRealtimeData.html?Code=2011'
    }, {
        text: '思明片区管网',
        value: 'MonitoringPointList.html?Code=301201'
    }, {
        text: '湖里片区管网',
        value: 'MonitoringPointList.html?Code=301202'
    }, {
        text: '集美片区管网',
        value: 'MonitoringPointList.html?Code=302201'
    }, {
        text: '杏林片区管网',
        value: 'MonitoringPointList.html?Code=302202'
    }, {
        text: '海沧片区管网',
        value: 'MonitoringPointList.html?Code=303201'
    }, {
        text: '同安片区管网',
        value: 'MonitoringPointList.html?Code=3042'
    }, {
        text: '翔安片区管网',
        value: 'MonitoringPointList.html?Code=305201'
    }]
}, {
    text: '监测运行',
    iconCls: 'iconPng icon-infoService',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '设备运行监控',
        value: 'DeviceOperationMonitoring.html'
    }, {
        text: '场站数据监控',
        value: 'StationDataMonitoring.html'
    }]
}, {
    text: '报警管理',
    iconCls: 'iconPng icon-alarm',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '报警处理',
        value: 'AlarmDisposalList.html'
    }, {
        text: '报警屏蔽',
        value: 'AlarmShieldingList.html'
    }, {
        text: '报警处理统计',
        value: 'AlarmDisposalStatistics.html'
    }, {
        text: '报警记录',
        value: 'AlarmList.html'
    }, {
        text: '阈值报警规则',
        value: 'AlarmRuleList.html'
    }, {
        text: '报警规则应用',
        value: 'AlarmRuleConfig.html'
    }, {
        text: '报警接收人',
        value: 'AlarmReceiverList.html'
    }]
}, {
    text: '系统管理',
    iconCls: 'iconPng icon-system',
    roleCodeList: ['data_viewer', 'admin'],
    children: [{
        text: '用户管理',
        value: 'UserList.html'
    }, {
        text: '组织管理',
        value: 'OrganizationList.html'
    }, {
        text: '角色管理',
        value: 'RoleList.html'
    }, {
        text: '关于系统',
        value: 'AboutUs.html'
    }]
}];

//根据角色获取当前用户的菜单
function getMenuData() {
    var roleCodeInfo = $.cookie('RoleCodeList');
    if ($.isNullOrEmpty(roleCodeInfo)) {
        return;
    }
    var roleCodeList = roleCodeInfo.split(',');
    //无系统管理员权限，移除左栏
    if (roleCodeList.indexOf('admin') == -1 && roleCodeList.indexOf('manager') == -1) {
        $('#west').remove();
    }
    var result = [];
    $.each(menuData, function (i) {
        if (existItem(roleCodeList, menuData[i].roleCodeList)) {
            result.push(menuData[i]);
        }
    });
    return result;
}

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
    var src = $(this).attr('src');
    if (!$.isNullOrEmpty(src)) {
        src = src.toLowerCase();
        var questionIndex = src.indexOf('?');
        if (questionIndex > 6) {
            src = src.substr(0, questionIndex);
        }
        if (src == 'desktop.html') {
            var html = '<span><span class="ui-breadcrumb-link ui-breadcrumb-link-first"><span>首页</span></span><span class="ui-breadcrumb-separator">/</span></span>';
            $('#breadcrumb').html(html);
            return;
        }
        $.each(menuData, function (i, m) {
            var moduleName = m.text;
            $.each(menuData[i].children, function (j, n) {
                var url = n.value.toLowerCase();
                var index = url.indexOf('?');
                if (index > 6) {
                    url = url.substr(0, index);
                }
                if (url == src) {
                    setBreadcrumb([moduleName, n.text]);
                    return true;
                }
            });
        });
    }
}

function setBreadcrumb(list) {
    var html = '<span><span class="ui-breadcrumb-link{1}"><span>{0}</span></span><span class="ui-breadcrumb-separator">/</span></span>';
    list.unshift('首页');
    var content = [];
    $.each(list, function (i, n) {
        var classValue = '';
        if (i == 0) {
            classValue = ' ui-breadcrumb-link-first';
        }
        content.push($.format(html, n, classValue));
    });
    var newHtml = content.join('');
    var oldHtml = $('#breadcrumb').html();
    if (newHtml != oldHtml) {
        $('#breadcrumb').empty().append(content.join(''));
    }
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