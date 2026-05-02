
$(function () {
    $(".form-img").click(function () {
        refreshCode();
    });
});

function login() {
    enableButton(false);
    $('#txtMsg').removeClass('ui-red').text('');
    var postData = { username: $.trim($('#txtUsername').val()), password: $.trim($('#txtPassword').val()), code: $.trim($('#txtCode').val()) };
    if (!postData.username) {
        $('#txtMsg').addClass('ui-red').text('账号不能为空！');
        enableButton(true);
        return;
    }
    if (!postData.password) {
        $('#txtMsg').addClass('ui-red').text('密码不能为空！');
        enableButton(true);
        return;
    }
    if (!postData.code) {
        $('#txtMsg').addClass('ui-red').text('验证码不能为空！');
        enableButton(true);
        return;
    }
    postData.password = encrypt(postData.password);
    $('#txtMsg').removeClass('ui-red').text('正在登录...');
    $.ajax({
        url: 'api/base/Login',
        type: 'GET',
        data: { username: $('#txtUsername').val(), password: encrypt($('#txtPassword').val()), code: $('#txtCode').val() },
        success: function (d) {
            if (d.Success) {
                $.cookie('RealName', d.Result.RealName);
                $.cookie('RoleCodeList', d.Result.RoleCodeList.join(','));
                $.cookie('cid', d.Result.UserId);
                $('#txtMsg').text('登录成功，正在跳转...');
                var allRequest = getRequest();
                if (allRequest['from'] && allRequest['from'] != '404.html') {
                    location.href = decodeURIComponent(allRequest['from']);
                    return;
                }
                if ($.cookie('RoleCodeList').indexOf('admin') >= 0) {
                    location.href = 'Pages/Index.html';
                } else {
                    location.href = 'Pages/Default.html';
                }
            } else {
                refreshCode();
                enableButton(true);
                $('#txtMsg').addClass('ui-red').text(d.Error.Message);
            }
        }, error: function () {
            refreshCode();
            enableButton(true);
        }
    });
}

function enableButton(flag) {
    if (flag) {
        $('#btnSummit').removeAttr('disabled');
    } else {
        $('#btnSummit').attr('disabled', 'disabled');
    }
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

function refreshCode() {
    var url = 'api/base/GetCaptcha?_r=' + Math.random();
    $('.form-img').attr('src', url);
}

function getRequest() {
    var search = location.search;
    if (search.substr(0, 1) == "?") { search = search.substr(1, search.length - 1); }
    var result = [];
    if (search.length > 0) {
        var params = search.split("&");
        for (var i = 0; i < params.length; i++) {
            var param = params[i];
            var pos = param.indexOf("=");
            var name = param.substring(0, pos);
            var value = param.substr(pos + 1);
            result.push({ name: name, value: value });
            result[name] = value;
        }
    }
    return result;
};