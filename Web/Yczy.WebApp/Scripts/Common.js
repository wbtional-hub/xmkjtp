(function (window, $) {
    //版本
    var version = "2020-07-06";

    $.isString = function (obj) { return $.type(obj) == "string"; };
    //测试对象是否是布尔（Boolean）类型值。
    $.isBoolean = function (obj) { return $.type(obj) == "boolean"; };

    //测试对象是否是字符串（String）类型值。
    $.isString = function (obj) { return $.type(obj) == "string"; };

    //测试对象是否是日期（Date）类型值。
    $.isDate = function (obj) { return $.type(obj) == "date"; };

    //测试对象是否是正则表达式（RegExp）。
    $.isRegExp = function (obj) { return $.type(obj) == "regexp"; };

    //测试传入的参数是否是一个 javscript 对象；
    $.isObject = function (obj) { return $.type(obj) == "object"; };

    //检测一个对象是否为一个数组对象或者类似于数组对（具有数组的访问方式：具有 length 属性、且具有属性名为数字的索引访问器）
    //注意：此方法传入 字符串 时执行，也会返回 true，因为 字符串 是一个字符数组。
    $.likeArray = function (obj) {
        if (obj == null || obj == undefined || $.isWindow(obj)) {
            return false;
        }
        if (obj.nodeType === 1 && obj.length) {
            return true;
        }
        var type = $.type(obj);
        return type === "array" || type !== "function" && $.isNumeric(obj.length) && obj.length >= 0;
    };

    //检测一个对象是否为一个数组对象或者类似于数组对（具有数组的访问方式：具有 length 属性、且具有属性名为数字的索引访问器）且不是字符串
    $.likeArrayNotString = function (obj) {
        return $.likeArray(obj) && !$.isString(obj);
    };

    //判断传入的 数组 是否为 Null 或者为空数组。
    $.isNullOrEmpty = function (str) {
        return str === undefined || str === null || str === "";
    };
    String.prototype.isNullOrEmpty = function () {
        return $.isNullOrEmpty(this);
    };

    //判断当前 String 对象是否以指定的字符串开头。
    $.startsWith = function (str, val) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        return str.substr(0, val.length) == val;
    };
    String.prototype.startsWith = function (val) { return $.startsWith(this, val); };

    //判断当前 String 对象是否以指定的字符串结尾。
    $.endsWith = function (str, val) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        return str.substr(str.length - val.length) == val;
    };
    String.prototype.endsWith = function (val) { return $.endsWith(this, val); };


    //返回一个新字符串，该字符串通过在此实例中的字符左侧填充空格或指定字符来来达到指定的总长度，从而使这些字符右对齐。
    $.padLeft = function (str, len, paddingChar) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        paddingChar = $.isNullOrEmpty(paddingChar) || !paddingChar.length ? " " : paddingChar;
        len = $.isNumeric(len) ? len : str.length;
        if (str.length < len) { for (; str.length < len; str = paddingChar + str) { } }
        return str;
    };
    String.prototype.padLeft = function (len, paddingChar) { return $.padLeft(this, len, paddingChar); };

    //返回一个新字符串，该字符串通过在此字符串中的字符右侧填充空格或指定字符来达到指定的总长度，从而使这些字符左对齐
    $.padRight = function (str, len, paddingChar) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        paddingChar = $.isNullOrEmpty(paddingChar) || !paddingChar.length ? " " : paddingChar;
        len = $.isNumeric(len) ? len : str.length;
        if (str.length < len) { for (; str.length < len; str += paddingChar) { } }
        return str;
    };
    String.prototype.padRight = function (len, paddingChar) { return $.padRight(this, len, paddingChar); };


    //截取当前字符串左边的指定长度内容。
    $.left = function (str, len) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        if (!$.isNumeric(len)) { len = parseInt(len, 10); }
        if (len < 0 || len > str.length) { len = str.length; }
        return str.substr(0, len);
    };
    String.prototype.left = function (len) { return $.left(this, len); };

    //截取当前字符串右边的指定长度内容。
    $.right = function (str, len) {
        str = String.isNullOrEmpty(str) ? "" : String(str);
        if (!coreUtil.isNumeric(len)) { len = parseInt(len, 10); }
        if (len < 0 || len > str.length) { len = str.length; }
        return str.substring(str.length - len, str.length);
    };
    String.prototype.right = function (len) { return $.right(this, len); };

    //将指定字符串中的格式项替换为指定的字符串表示形式。
    $.format = function () {
        if (arguments.length == 0) {
            return null;
        }

        var str = arguments[0];
        for (var i = 1; i < arguments.length; i++) {
            var re = new RegExp('\\{' + (i - 1) + '\\}', 'gm');
            str = str.replace(re, arguments[i]);
        }
        return str;
    };
    String.prototype.format = function () {
        if (arguments.length < 1) {
            return this;
        }
        var strSource = this;
        for (var i = 0; i < arguments.length; i++) {
            var re = new RegExp('\\{' + i + '\\}', 'gm');
            strSource = strSource.replace(re, arguments[i]);
        }
        return strSource;
    };
    //字符串格式化函数
    String.prototype.format = function (strSeparater) {
        if (2 > arguments.length)
            return this;

        var strSource = this;
        for (var i = 1; i < arguments.length; i++) {
            strSource = strSource.replace(strSeparater, arguments[i]);
        }

        return strSource;
    };
    Date.prototype.format = function (format) {
        var o = {
            "M+": this.getMonth() + 1, //month        
            "d+": this.getDate(),    //day        
            "h+": this.getHours(),   //hour        
            "m+": this.getMinutes(), //minute        
            "s+": this.getSeconds(), //second        
            "q+": Math.floor((this.getMonth() + 3) / 3),  //quarter        
            "S": this.getMilliseconds() //millisecond        
        }
        if (/(y+)/.test(format))
            format = format.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (var k in o)
            if (new RegExp("(" + k + ")").test(format))
                format = format.replace(RegExp.$1, RegExp.$1.length == 1 ? o[k] : ("00" + o[k]).substr(("" + o[k]).length));
        return format;
    }
    //转换成日期。
    $.toDate = function (str) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        try { return new Date(str.replace(/-/g, "\/")); }
        catch (e) { return null; }
    };
    String.prototype.toDate = function () { return $.toDate(this); };

    //  将字符串对象转换成 布尔(boolean) 值
    $.toBoolean = function (str) {
        if (typeof str == "boolean") { return str; }
        str = $.isNullOrEmpty(str) ? "" : String(str).toLowerCase();
        str = $.trim(str);
        return str == "true" || str == "yes" || str == "y" || str == "t" || str == "1";
    };
    String.prototype.toBoolean = function () { return $.toBoolean(this); };

    //  将字符串对象转换成 整数(int) 值
    $.toInteger = function (str) { return parseInt(str); };
    String.prototype.toInteger = function () { return $.toInteger(this); };

    //  将字符串对象转换成 数值(Number)。
    $.toNumber = function (str) { return $.toFloat(str); };
    String.prototype.toNumber = function () { return $.toNumber(this); };

    //  将字符串对象转换成 浮点数(float) 值
    $.toFloat = function (str) { return parseFloat(str); };
    String.prototype.toFloat = function () { return $.toFloat(this); };

    //  将字符串对象转换成 数值
    $.toNumeric = function (str) {
        str = $.isNullOrEmpty(str) ? "" : String(str);
        str = $.trim(str);
        return str.indexOf(".") > -1 ? $.toFloat(str) : $.toInteger(str);
    };
    String.prototype.toNumeric = function () { return $.toNumeric(this); };

    //处理行政区划代码
    $.trimDivisionCode = function (code) {
        if (code.length == 12 && code.endsWith('000')) {
            code = code.substring(0, 9);
        }
        if (code.length == 9 && code.endsWith('000')) {
            code = code.substring(0, 6);
        }
        if (code.length == 6 && code.endsWith('00')) {
            code = code.substring(0, 4);
        }
        if (code.length == 4 && code.endsWith('00')) {
            code = code.substring(0, 2);
        }
        return code;
    }
    String.prototype.trimDivisionCode = function () { return $.trimDivisionCode(this); };
    //////////////////////////////////////////////////////////
    //应用程序目录
    $.rootUrl = '';
    $.getRootUrl = function () {
        if ($.rootUrl == '') {
            var __url = "";
            //var host = window.location.origin;
            var host = "";
            if (!window.location.origin) {
                host = window.location.protocol + "//" + window.location.hostname + (window.location.port ? ':' + window.location.port : '');
            } else {
                host = window.location.origin;
            }
            var lastHost = host.substr(host.length - 1);
            if (lastHost == "/") {
                host = host.substr(0, host.length - 1);
            }
            var pathName = window.location.pathname;
            var targetArr = $("script");
            if (targetArr.length <= 0) {
                targetArr = $("link");
            }
            if (targetArr.length > 0) {
                var tempUrl = targetArr.eq(0).attr("src") || "";
                if (tempUrl == "") {
                    tempUrl = targetArr.eq(0).attr("href") || "";
                }
                if (tempUrl != "") {
                    if (tempUrl.indexOf("..") >= 0) {
                        if (pathName.indexOf("/") > -1) {
                            var tempUrlPaths = tempUrl.split('/');
                            var tempLengths = 0;
                            for (var i = 0, imax = tempUrlPaths.length; i < imax; i++) {
                                if (tempUrlPaths[i] == ".." || tempUrlPaths[i] == "") {
                                    tempLengths += 1;
                                } else {
                                    break;
                                }
                            }
                            var paths = pathName.split('/');
                            if (paths.length < (tempLengths + 1)) {
                                __url = host;
                            } else {
                                __url = host;
                                for (var i = 0, imax = paths.length - tempLengths - 1; i < imax; i++) {
                                    if (paths[i] == "") {
                                        continue;
                                    }
                                    __url += "/" + paths[i];
                                }
                            }
                        } else {
                            __url = host;
                        }


                    } else {
                        if (pathName.indexOf("/") > -1) {//说明该部署方案为虚拟目录的部署方案，需要推理出虚拟目录
                            var paths = pathName.split('/');
                            if (paths.length > 0) {
                                __url = host;
                                for (var i = 0, imax = paths.length - 1; i < imax; i++) {
                                    if (paths[i].length > 0) {
                                        __url += "/" + paths[i];
                                    }
                                }
                            }

                        } else {//说明不是虚拟目录的部署方案，可直接使用当前的host当做跟目录
                            __url = host;
                        }
                    }
                } else {
                    __url = host;
                }
            } else {
                __url = host;
            }
            $.rootUrl = __url + "/";
        }
        return $.rootUrl;
    }
    $.getRootUrl();
    ////////////////////////////////////////////////////////////
    var getRequest = function () {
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
    $.allRequest = getRequest();
    //获取查询字符串 $.request('key')
    $.request = function (key) {
        return $.allRequest[key];
    };

    $.compute = function (rows, colName) {
        var total = 0;
        for (var i = 0; i < rows.length; i++) {
            total += parseFloat(isNaN(rows[i][colName]) || $.trim(rows[i][colName]) == '' ? 0 : rows[i][colName]);
        }
        return parseFloat(total.toFixed(2));
    }

    ////////////////////////////////////////////////////////////

    //在不弹出关闭提示确认的情况下直接关闭当前浏览器窗口。
    $.closeWindowNoConfirm = function () {
        window.top.opener = null;
        window.top.open('', '_self', '');
        window.top.close();
    };

    //关闭当前浏览器窗口，同 window.close。
    $.closeWindow = window.close;

    $.show = function (msg, icon) {
        if (top != window) {
            top.$.show(msg, icon);
            return;
        }

        icon = icon || 'success';
        $.messager.show({
            cls: 'ui-nofity',
            headerCls: 'ui-nofity-head',
            bodyCls: 'ui-nofity-body',
            width: 'auto',
            height: 'auto',
            title: '',
            msg: '<div class="messager-icon messager-' + icon + '"></div>' + msg,
            showType: 'null',
            style: {
                right: '',
                top: document.body.scrollTop + document.documentElement.scrollTop + 7,
                bottom: ''
            }
        });
    };

    $.alert = function (title, msg, icon, fn) {
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.alert)) {
            top.$.alert(title, msg, icon, fn);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.alert)) {
            parent.$.alert(title, msg, icon, fn);
            return
        }
        $.messager.alert(title, msg, icon, fn);
    };

    $.confirm = function (title, msg, fn) {
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.confirm)) {
            top.$.confirm(title, msg, fn);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.confirm)) {
            parent.$.confirm(title, msg, fn);
            return
        }
        $.messager.confirm(title, msg, fn);
    };

    $.prompt = function (title, msg, fn) {
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.prompt)) {
            top.$.prompt(title, msg, fn);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.prompt)) {
            parent.$.prompt(title, msg, fn);
            return
        }
        $.messager.prompt(title, msg, fn);
    };

    $.progress = function (options) {
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.progress)) {
            top.$.progress(options);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.progress)) {
            parent.$.progress(options);
            return
        }
        $.messager.progress(options);
    };

    //添加onAfterClose属性
    if ($.fn.window && $.fn.window.defaults) {
        $.fn.window.defaults.onAfterClose = $.noop;
        $.fn.window.defaults.data = null;
    }

    //关闭窗口
    $.closeWindow = function (title) {
        var selectedWin = $('div.win[key="' + title + '"]');
        if (selectedWin.length > 0 && selectedWin.data('window')) {
            selectedWin.window('close');
        }
    };

    //打开窗口
    $.openWindow = function (title, content, width, height) {
        var selectedWin = $('div.win[key="' + title + '"]');
        if (selectedWin.length > 0 && selectedWin.data('window')) {
            selectedWin.window('open');
        } else {
            var target = $('<div class="win" key="' + title + '"></div>');
            var win = target.appendTo('body');
            win.window({
                title: title,
                width: width,
                height: height,
                modal: true,
                collapsible: false,
                minimizable: false,
                maximizable: false,
                closable: true,
                content: content,
                onClose: function () {
                }
            });
        }
    }

    //打开页面
    //onAfterClose:关闭后事件，data：提供给被打开页面的数据,width和height可以设置成'auto'
    $.openPage = function (title, url, onAfterClose, data, width, height, noCloseButton) {
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.openPage)) {
            top.$.openPage(title, url, onAfterClose, data, width, height, noCloseButton);
            return
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.openPage)) {
            parent.$.openPage(title, url, onAfterClose, data, width, height, noCloseButton);
            return
        }

        if (url.indexOf('?') > 1) {
            url += $.format('&_title={0}&_r={1}', encodeURIComponent(title), Math.random().toString().substr(2));
        } else {
            url += $.format('?_title={0}&_r={1}', encodeURIComponent(title), Math.random().toString().substr(2));
        }

        var customClass = 'fix';
        var windowWidth = width;
        var windowHeight = height;
        if (!width || width == 'auto') {
            customClass += ' auto-width';
            windowWidth = $('body').width() - 20;
        } else if ($('body').width() < windowWidth) {
            windowWidth = $('body').width() - 20;
        }

        if (!height || height == 'auto') {
            customClass += ' auto-height';
            windowHeight = $('body').height() - 20
        } else if ($('body').height() < windowHeight) {
            windowHeight = $('body').height() - 20;;
        }

        if (!width) {
            width = 0;
        }
        if (!height) {
            height = 0;
        }

        var win = $('<div class="page ' + customClass + '" key="' + title + '"  fixwidth="' + width + '" fixheight="' + height + '" ></div>').appendTo('body');
        win.window({
            onAfterClose: onAfterClose,
            data: data,
            title: title,
            width: windowWidth,
            height: windowHeight,
            fixwidth: width,
            fixheight: height,
            modal: true,
            collapsible: false,
            minimizable: false,
            maximizable: false,
            closable: noCloseButton == true ? false : true,
            content: '<iframe style="display:block;width:100%;height:100%;" frameborder="0" src="' + url + '" />',
            onClose: function () {
                var iframe = $(this).children()[0];
                //$(iframe).contents().find("head>link").each(function () {
                //    $(this).attr('href', '');
                //});
                iframe.src = 'about:blank';
                try {
                    iframe.contentWindow.document.clear();
                    iframe.contentWindow.close();
                } catch (e) { }
                iframe.parentNode.removeChild(iframe);
                $(this).parent().next().unbind().remove();
                $(this).parent().next().unbind().remove();
                $(this).window('destroy', true);
            }
        });
        window["openedPage"] = win;
    }

    //关闭页面
    $.closePage = function (title) {
        if (!title) {
            title = decodeURIComponent($.request('_title'));
        }
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.closePage)) {
            top.$.closePage(title);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.closePage)) {
            parent.$.closePage(title);
            return
        }

        var selectedPage = $('div.page[key="' + title + '"]');
        if (selectedPage.length > 0 && selectedPage.data('window')) {
            selectedPage.window('close');
        }
    }

    //关闭页面和执行回调
    //callbackParam:回调参数
    $.closePageAndCallback = function (callbackParam, title) {
        if (!title) {
            title = decodeURIComponent($.request('_title'));
        }
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.closePageAndCallback)) {
            top.$.closePageAndCallback(callbackParam, title);
            return;
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.closePageAndCallback)) {
            parent.$.closePageAndCallback(callbackParam, title);
            return
        }
        var selectedPage = $('div.page[key="' + title + '"]');
        if (selectedPage.length > 0 && selectedPage.data('window')) {
            var onAfterClose = selectedPage.window('options').onAfterClose;
            if ($.isFunction(onAfterClose)) {
                var initData = selectedPage.window('options').data
                var returnState = onAfterClose(callbackParam, initData);
                if (!$.isNullOrEmpty(returnState) && returnState == false) {
                    return;
                }
            }
            selectedPage.window('close');
        }
    }

    //获取页面数据
    $.getPageData = function (title) {
        if (!title) {
            title = decodeURIComponent($.request('_title'));
        }
        if (top != window && $.isFunction(top.$) && $.isFunction(top.$.getPageData)) {
            return top.$.getPageData(title);
        } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.getPageData)) {
            return parent.$.getPageData(title);
        }
        var selectedPage = $('div.page[key="' + title + '"]');
        if (selectedPage.length > 0 && selectedPage.data('window')) {
            return selectedPage.window('options').data;
        }
        return null;
    }

    //重置窗体大小和位置
    $(window).resize(function () {
        $('div.page.auto-width').window('resize', {
            width: $('body').width() - 20
        });
        $('div.page.auto-height').window('resize', {
            height: $('body').height() - 20
        });

        var winWidth = $('body').width();
        var winHeight = $('body').height();
        $('div.page.fix').each(function (i) {
            var currentWidth = $(this).window('options').width;
            var currentHeight = $(this).window('options').height;

            var fixwidth = parseInt($(this).attr('fixwidth'));
            var fixheight = parseInt($(this).attr('fixheight'));

            var result = {};
            if (fixwidth && winWidth < fixwidth) {
                result.width = winWidth - 20;
            } else if (currentWidth != fixwidth) {
                result.width = fixwidth;
            }

            if (fixheight && winHeight < fixheight) {
                result.height = winHeight - 20;
            } else if (currentHeight != fixheight) {
                result.height = fixheight;
            }

            if (!$.isEmptyObject(result)) {
                $(this).window('resize', result);
            }
        });

        $('div.win, div.page').window('center');
    });

    if ($.fancybox) {
        //关闭页面
        $.openMultimedia = function (data, index, options) {
            if (top != window && $.isFunction(top.$) && $.isFunction(top.$.openMultimedia)) {
                top.$.openMultimedia(data, index, options);
                return;
            } else if (parent != window && $.isFunction(parent.$) && $.isFunction(parent.$.openMultimedia)) {
                parent.$.openMultimedia(data, index, options);
                return
            }
            options = options || {};
            index = index || 0;
            $.fancybox.open(data, options, index);
        }
    }

    //注册控件
    if ($.parser) {
        $.controls = [];
        $.each($.parser.plugins, function (i, n) {
            $.fn['_' + n] = function (param) {
                var selector = this;
                $.controls.push({ type: n, selector: selector, param: param });
            }
        });

        $.initControls = function () {
            $.each($.parser.plugins, function (i, n) {
                var pluginName = n;
                $.each($.controls, function (j, o) {
                    if (pluginName == o.type.toLowerCase()) {
                        o.selector[o.type](o.param);
                    }
                });
            });
            $.controls = [];
        }

        //删除页面加载遮罩层
        $.hidePageLoading = function () {
            $('.ui-page-loading').remove();
        }
    }

    //初始化页面
    $._pageLoad = function () { };
    $.pageLoad = function (fn) {
        if ($.isFunction(fn)) {
            $._pageLoad = fn;
        }
    }
    $(function () {
        $._pageLoad();
    });

    /////////////////////////////////////////////////////////////

    $.ajaxSetup({
        showLoading: false,
        showError: true,
        showSuccess: false,
        beforeSend: function (XHR) {
            if (this.showLoading) {
                $('body').showLoading();
            }
        },
        dataFilter: function (data, type) {
            try {
                var result = $.parseJSON(data);
                if (result.state == 0 && result.errorCode == 30) {
                    $.alert('错误', result.message, 'error');
                    return;
                } else if (result.state == 0 && result.errorCode == 1) {
                    window.top.location = 'Login.html';
                    return;
                }
            }
            catch (ex) { }
            return data;
        },
        complete: function (XHR, TS) {
            if (this.showLoading) {
                $('body').hideLoading();
            }
            //            if (XHR.status == 0) {
            //                return;
            //            }else if (XHR.status != 200) {
            //                try {
            //                    var data = $.parseJSON(XHR.responseText);
            //                    $.alert('错误', data.errorCode + ',' + data.message, 'error');
            //                }catch (ex) {
            //                     $.alert('错误', XHR.status + ',' + XHR.responseText, 'error');
            //                }
            //            } else {
            //                try {
            //                    var data = $.parseJSON(XHR.responseText);
            //                    if (data && data.errorCode == 1) {
            //                        $.dmk.showLoginBox();
            //                        return;
            //                    }
            //                    if (this.showSuccess && data.state == 1 && data.message) {
            //                        $.show(data.message, 'success');
            //                    } else if (this.showError && data.state == 0 && data.message) {
            //                        $.alert('错误', data.message, 'error');
            //                    }
            //                }
            //                catch (ex) {
            //                    $.alert('错误', '未知错误', 'error');
            //                }
            //            }
        }
    });

    /////////////////////////////////////////////////////////

    //form插件获取数据
    $.extend($.fn.form.methods, {
        get: function (jq) {
            var array = jq.serializeArray();
            var result = {};
            $.each(array, function (i, n) {
                if (result.hasOwnProperty(n.name)) {
                    result[n.name] += ',' + n.value;
                } else {
                    result[n.name] = n.value;
                }
            });
            return result;
        }
    });

    //自定义jQuery EasyUI validatebox验证规则
    $.extend($.fn.validatebox.defaults.rules, {
        maxLength: {
            validator: function (value, param) {
                return value.length <= param[0];
            },
            message: '最多输入{0}个字符'
        },
        minLengthX: {
            validator: function (value, param) {
                return value.length >= param[0];
            },
            message: '至少输入{0}个{1}'
        },
        fixedLengthX: {
            validator: function (value, param) {
                return value.length == param[0];
            },
            message: '必须输入{0}个{1}'
        },
        lengthX: {
            validator: function (value, param) {
                return value.length >= param[0] && value.length <= param[1];
            },
            message: '输入{0}到{1}个{2}'
        },
        number: {
            validator: function (value) {
                return $.isNumeric(value);
            },
            message: '请输入数字'
        }
    });
})(window, jQuery);