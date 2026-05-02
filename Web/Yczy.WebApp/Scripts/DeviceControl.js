$.pageLoad(function () {
    DeviceControl.init();
});

let DeviceControl = {
    controlType: null,
    init: function () {
        let self = this;
        self.initControls();
    },
    initControls: function () {
        let self = this;
        $('#panel')._panel({
            fit: true,
            border: false,
            footer: '#footer'
        });
        $('#submit')._linkbutton({
            onClick: function () {
                self.submit();
            }
        });
        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $.initControls();
        self.load();
        $.hidePageLoading();
    },
    load: function () {
        let self = this;
        let postData = { ParameterId: $.request('parameterId'), SkipCount: 0, MaxResultCount: 100 };
        $.ajax({
            async: false,
            url: '../api/services/common/basicParameterOperation/GetList',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(postData),
            success: function (d) {
                if (d.Success && d.Result.TotalCount > 0) {
                    let html = [];
                    html.push($.format('<div class="ui-device-name">{0}</div>', decodeURIComponent($.request('device'))));
                    $.each(d.Result.Items, function (index, item) {
                        html.push('<div class="ui-device-tag">');
                        html.push($.format('<div class="ui-tag-label">{0}</div>', item.Label ? (item.Label + '：') : ' '));
                        html.push($.format('<div class="ui-tag-control">'));
                        if (item.ControlType == 'RadioButton') {
                            self.controlType == 'RadioButton'
                            html.push($.format('<input class="ui-input-radiobutton" name="WriteValue" value="{1}" label="{0}"  data-options="labelPosition:\'after\',key:\'{2}\'">', item.OperationName, item.DefaultValue, item.Id));
                        } else if (item.ControlType == 'NumberBox') {
                            self.controlType == 'NumberBox'
                            html.push($.format('<input class="ui-input-number" type="text" name="WriteValue" value="{0}" min="{1}" max="{2}" />', item.DefaultValue, item.MinValue, item.MaxValue));
                        }
                        html.push($.format('</div>'));
                        html.push($.format('<div class="ui-tag-unit">{0}</div>', item.Unit || ''));
                        html.push('</div>');
                        if (index == 0) {
                            html.push($.format('<div class="ui-hide"><input type="hidden" id="ParameterOperationId" name="ParameterOperationId" value="{0}" /></div>', item.Id));
                        }
                    });
                    $('#ff').prepend(html.join(''));
                    $('#ff').form();
                    $('.ui-input-number').numberbox({ width: 160, precision: 3 });
                    $('.ui-input-radiobutton').radiobutton({
                        required: true, onChange: function (checked) {
                            let opt = $(this).radiobutton('options');
                            $('#ParameterOperationId').val(opt.key);
                        }
                    });
                    $('.ui-input-reason').combobox({ data: [{ text: '调度', value: '调度', selected: true }, { text: '维修', value: '维修' }, { text: '其他', value: '其他' }], panelHeight: 'auto' });
                    $('.ui-input-password').textbox({ prompt: '' });
                }
            }
        });
    },
    close: function () {
        $.closePage();
    },
    submit: function () {
        if (!$('#ff').form('validate')) {
            return;
        }
        let postData = $('#ff').form('get');
        postData.DeviceName = decodeURIComponent($.request('device'));
        if (!postData.ParameterOperationId) {
            $.alert('警告', '未选择或输入', 'warning');
            return;
        }
        if (!postData.WriteValue) {
            $.alert('警告', '未选择或输入', 'warning');
            return;
        }
        if (!postData.Reason) {
            $.alert('警告', '操作原因不能为空', 'warning');
            return;
        }
        if (!postData.Password) {
            $.alert('警告', '操作密码不能为空', 'warning');
            return;
        }
        console.log(postData);
        $.ajax({
            showLoading: true,
            url: '../api/services/common/remoteControl/Operation',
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
};
