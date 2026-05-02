if ($.fn.pagination) {
    $.fn.pagination.defaults.beforePageText = '第';
    $.fn.pagination.defaults.afterPageText = '共{pages}页';
    $.fn.pagination.defaults.displayMsg = '显示{from}到{to},共{total}记录';
}
if ($.fn.datagrid) {
    $.fn.datagrid.defaults.loadMsg = '正在加载，请稍等...';
    $.fn.datagrid.defaults.emptyMsg = '暂无记录';
}
if ($.fn.treegrid && $.fn.datagrid) {
    $.fn.treegrid.defaults.loadMsg = $.fn.datagrid.defaults.loadMsg;
    $.fn.treegrid.defaults.emptyMsg = $.fn.datagrid.defaults.emptyMsg;
}
if ($.messager) {
    $.messager.defaults.ok = '确定';
    $.messager.defaults.cancel = '取消';
}
$.map(['validatebox', 'textbox', 'passwordbox', 'filebox', 'searchbox',
    'combo', 'combobox', 'combogrid', 'combotree', 'combogrid', 'combotreegrid',
    'datebox', 'datetimebox', 'numberbox',
    'spinner', 'numberspinner', 'timespinner', 'datetimespinner'], function (plugin) {
        if ($.fn[plugin]) {
            $.fn[plugin].defaults.missingMessage = '该输入项为必输项';
        }
    });
if ($.fn.validatebox) {
    $.fn.validatebox.defaults.rules.email.message = '请输入有效的电子邮件地址';
    $.fn.validatebox.defaults.rules.url.message = '请输入有效的URL地址';
    $.fn.validatebox.defaults.rules.length.message = '输入内容长度必须介于{0}和{1}之间';
    $.fn.validatebox.defaults.rules.remote.message = '请修正该字段';
    $.fn.validatebox.defaults.validateOnCreate = false;
    //扩展验证规则
    $.extend($.fn.validatebox.defaults.rules, {
        equalTo: {
            validator: function (value, param) {
                return $(param[0]).textbox('getValue') == value;
            },
            message: '{1}'
        },
        notEqualTo: {
            validator: function (value, param) {
                return $(param[0]).textbox('getValue') != value;
            },
            message: '{1}'
        },
        phoneNumber: {
            validator: function (value, param) {
                return /^1[3-8]\d{9}$/.test(value);
            },
            message: '{0}'
        },
        reg: {
            validator: function (value, param) {
                var regex = param[0];
                var re = new RegExp(regex);
                return re.test(value);
            },
            message: '{1}'
        },
        remote: {
            validator: function (value, param) {
                var url = param[0];
                if ($.isNullOrEmpty(url)) {
                    return true;
                }
                if ($.isNullOrEmpty(value)) {
                    return true;
                }
                var data = { OriginalValue: $.trim(value) };
                if ($.isFunction(param[2])) {
                    $.extend(data, param[2]());
                }
                var ret = false;
                var response = $.ajax({
                    url: url,
                    contentType: 'application/json',
                    data: JSON.stringify(data),
                    async: false,
                    cache: false,
                    type: 'post'
                }).responseText;
                var d = JSON.parse(response);
                if (d.Success) {
                    ret = d.Result;
                }
                return ret;
            },
            message: '{1}'
        }
    });
}
if ($.fn.calendar) {
    $.fn.calendar.defaults.weeks = ['日', '一', '二', '三', '四', '五', '六'];
    $.fn.calendar.defaults.months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
}
if ($.fn.datebox) {
    $.fn.datebox.defaults.currentText = '今天';
    $.fn.datebox.defaults.closeText = '关闭';
    $.fn.datebox.defaults.okText = '确定';
    $.fn.datebox.defaults.formatter = function (date) {
        var y = date.getFullYear();
        var m = date.getMonth() + 1;
        var d = date.getDate();
        return y + '-' + (m < 10 ? ('0' + m) : m) + '-' + (d < 10 ? ('0' + d) : d);
    };
    $.fn.datebox.defaults.parser = function (s) {
        if (!s) return new Date();
        var ss = s.split('-');
        var y = parseInt(ss[0], 10);
        var m = parseInt(ss[1], 10);
        var d = parseInt(ss[2], 10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
            return new Date(y, m - 1, d);
        } else {
            return new Date();
        }
    };
}
if ($.fn.datetimebox && $.fn.datebox) {
    $.extend($.fn.datetimebox.defaults, {
        currentText: $.fn.datebox.defaults.currentText,
        closeText: $.fn.datebox.defaults.closeText,
        okText: $.fn.datebox.defaults.okText
    });
}
if ($.fn.datetimespinner) {
    $.fn.datetimespinner.defaults.selections = [[0, 4], [5, 7], [8, 10], [11, 13], [14, 16], [17, 19]]
}
if ($.fn.validatebox) {
    $.fn.validatebox.defaults.validateOnCreate = false;
}

function _err(target, message) {
    var t = $(target);
    if (t.hasClass('textbox-text')) {
        t = t.parent();
    }
    var m = t.next('.error-message');
    if (!message) {
        m.hide();
    } else {
        if (!m.length) {
            m = $('<div class="error-message"><div class="alert"></div></div>').insertAfter(t);
        }
        m.show().children('.alert').html(message);
    }
};

if ($.fn.textbox) {
    $.fn.textbox.defaults.prompt = '请输入';
    $.fn.textbox.defaults.height = 30;
    $.fn.textbox.defaults.validateOnCreate = false;
    $.fn.textbox.defaults.err = _err;
}
if ($.fn.passwordbox) {
    $.fn.passwordbox.defaults.height = 30;
    $.fn.passwordbox.defaults.validateOnCreate = false;
    $.fn.passwordbox.defaults.err = _err;
}
if ($.fn.maskedbox) {
    $.fn.maskedbox.defaults.height = 30;
    $.fn.maskedbox.defaults.validateOnCreate = false;
    $.fn.maskedbox.defaults.err = _err;
}
if ($.fn.combo) {
    $.fn.combo.defaults.height = 30;
    $.fn.combo.defaults.validateOnCreate = false;
    $.fn.combo.defaults.err = _err;
}
if ($.fn.combobox) {
    $.fn.combobox.defaults.prompt = '请选择';
    $.fn.combobox.defaults.height = 30;
    $.fn.combobox.defaults.validateOnCreate = false;
    $.fn.combobox.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).combobox('clear');
        }
    }];
    $.fn.combobox.defaults.err = _err;
}
if ($.fn.combotree) {
    $.fn.combobox.defaults.prompt = '请选择';
    $.fn.combotree.defaults.height = 30;
    $.fn.combotree.defaults.validateOnCreate = false;
    $.fn.combotree.defaults.err = _err;
}
if ($.fn.combogrid) {
    $.fn.combobox.defaults.prompt = '请选择';
    $.fn.combogrid.defaults.height = 30;
    $.fn.combogrid.defaults.validateOnCreate = false;
    $.fn.combogrid.defaults.err = _err;
    $.fn.combogrid.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).combogrid('clear');
        }
    }];
}
if ($.fn.combotreegrid) {
    $.fn.combobox.defaults.prompt = '请选择';
    $.fn.combotreegrid.defaults.height = 30;
    $.fn.combotreegrid.defaults.validateOnCreate = false;
    $.fn.combotreegrid.defaults.err = _err;
    $.fn.combotreegrid.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).combotreegrid('clear');
        }
    }];
}
if ($.fn.tagbox) {
    $.fn.tagbox.defaults.height = 30;
    $.fn.tagbox.defaults.validateOnCreate = false;
    $.fn.tagbox.defaults.err = _err;
}
if ($.fn.numberbox) {
    $.fn.numberbox.defaults.prompt = '请输入';
    $.fn.numberbox.defaults.height = 30;
    $.fn.numberbox.defaults.validateOnCreate = false;
    $.fn.numberbox.defaults.err = _err;
}
if ($.fn.datebox) {
    $.fn.datebox.defaults.prompt = '请选择';
    $.fn.datebox.defaults.height = 30;
    $.fn.datebox.defaults.validateOnCreate = false;
    $.fn.datebox.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).datebox('clear');
        }
    }];
    $.fn.datebox.defaults.err = _err;
}
if ($.fn.datetimebox) {
    $.fn.datetimebox.defaults.prompt = '请选择';
    $.fn.datetimebox.defaults.height = 30;
    $.fn.datetimebox.defaults.validateOnCreate = false;
    $.fn.datetimebox.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).datetimebox('clear');
        }
    }];
    $.fn.datetimebox.defaults.err = _err;
}
if ($.fn.datetimespinner) {
    $.fn.datetimespinner.defaults.height = 30;
    $.fn.datetimespinner.defaults.validateOnCreate = false;
    $.fn.datetimespinner.defaults.icons = [{
        iconCls: 'icon-clear',
        handler: function (e) {
            $(e.data.target).datetimespinner('clear');
        }
    }];
    $.fn.datetimespinner.defaults.err = _err;
}
if ($.fn.spinner) {
    $.fn.spinner.defaults.height = 30;
    $.fn.spinner.defaults.validateOnCreate = false;
    $.fn.spinner.defaults.err = _err;
}
if ($.fn.numberspinner) {
    $.fn.numberspinner.defaults.prompt = '请输入';
    $.fn.numberspinner.defaults.height = 30;
    $.fn.numberspinner.defaults.validateOnCreate = false;
    $.fn.numberspinner.defaults.err = _err;
}
if ($.fn.timespinner) {
    $.fn.timespinner.defaults.height = 30;
    $.fn.timespinner.defaults.validateOnCreate = false;
    $.fn.timespinner.defaults.err = _err;
}
if ($.fn.filebox) {
    $.fn.filebox.defaults.height = 30;
    $.fn.filebox.defaults.validateOnCreate = false;
    $.fn.filebox.defaults.err = _err;
}
if ($.fn.linkbutton) {
    $.fn.linkbutton.defaults.height = 30;
}