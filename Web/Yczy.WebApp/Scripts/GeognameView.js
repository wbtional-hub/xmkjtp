$.pageLoad(function () {
    GeognameView.init();
});

var GeognameView = {
    oldData: {},
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;
        $('#wrapper')._panel({
            border: false,
            fit: true,
            footer: '#toolbar'
        });

        $('#tabs')._tabs({
            tabHeight: 50,
            fit: true,
            border: false
        });

        $('#mainForm')._form();

        $('#DivisionName,#CategoryName')._textbox({ editable: false });

        $('#StandardName')._textbox({ prompt: '', editable: false });
        $('#FormerName')._textbox({ prompt: '', editable: false });

        $('#Address')._textbox({
            prompt: '',
            editable: false
        });

        $('#IntersectionType')._textbox({
            prompt: '',
            editable: false
        });

        $('#DistrictBrigade')._textbox({
            prompt: '',
            editable: false
        });

        $('#ExistSchool')._checkbox({
            readonly: true,
            label: $('#labelOne'),
            checked: false
        });
        $('#ExistBusinessDistrict')._checkbox({
            readonly: true,
            label: $('#labelTwo'),
            checked: false
        });
        $('#ExistHospital')._checkbox({
            readonly: true,
            label: $('#labelThree'),
            checked: false
        });


        //$('#Pinyin')._textbox({ editable: false });
        //$('#MinorityLanguageName')._textbox({ editable: false });

        $('#LocationWkt')._webmap({ name: 'LocationWkt', value: '', fit: true });
        $('#editLocationWkt')._linkbutton({
            width: 76,
            onClick: function () {
            }
        });

        $('#Origin,#Meaning,#History,#Overview')._textbox({
            prompt: '',
            multiline: true,
            height: 80,
            editable: false
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });
        $('#reset')._linkbutton({
            onClick: function () {
                self.reset();
            }
        });
        $('#save')._linkbutton({
            onClick: function () {
                self.save();
            }
        });

        $('#Attachment')._simpleuploader({
            url: '../api/File/PostFile',
            formData: { DataKey: 'Geogname.Attachment' },
            multiple: false,
            extensions: 'png,jpg,mp4',
            mimeTypes: 'image/png,image/jpeg,video/mp4',
            editable: false
        });

        $('#PipeNetworkPicture')._simpleuploader({
            url: '../api/File/PostFile',
            formData: { DataKey: 'Geogname.Picture' },
            multiple: false,
            extensions: 'png,jpg,mp4',
            mimeTypes: 'image/png,image/jpeg,video/mp4',
            editable: false
        });

        $('#Construction').datagrid({
            border: false,
            fit: true,
            fitColumns: true,
            rownumbers: true,
            pagination: false,
            striped: true,
            singleSelect: true,
            toolbar: '#gridToolbar',
            pageSize: 20,
            idField: 'Id',
            columns: [[
                { field: 'ConstructionDate', title: '建设/改造时间', width: 13, align: 'center', formatter: self.formatDate },
                { field: 'ConstructionUnit', title: '建设/改造单位', width: 21 },
                { field: 'FirstExecutiveUnit', title: '第一施工单位', width: 20 },
                { field: 'SecondExecutiveUnit', title: '第二施工单位', width: 20 },
                { field: 'StartWarrantyPeriod', title: '保修期开始', width: 13, align: 'center', formatter: self.formatDate },
                { field: 'EndWarrantyPeriod', title: '保修期截止', width: 13, align: 'center', formatter: self.formatDate }
            ]]
        });

        $.initControls();
    },
    load: function () {
        var self = this;
        var id = $.request('id');
        $.ajax({
            showLoading: false,
            url: '../api/services/common/geogname/GetById',
            data: { id: id },
            type: 'GET',
            success: function (d) {
                if (d.Success) {
                    self.oldData = d.Result
                    $('#mainForm').form('load', d.Result);
                    if (d.Result.CategoryCode == '23650') {
                        $('.ui-intersection').removeClass('ui-hide');
                    } else {
                        $('.ui-intersection').addClass('ui-hide');
                    }
                    $('#Attachment').simpleuploader('loadList', d.Result.Attachment);
                    $('#PipeNetworkPicture').simpleuploader('loadList', d.Result.PipeNetworkPicture);
                    $('#Construction').datagrid('loadData', d.Result.ConstructionList);
                } else {
                    $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                }
                $.hidePageLoading();
            }
        });
    },
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
    },
    getPageName() {
        var pageName = '查看地名';
        return pageName;
    },
    formatDate: function (val) {
        if ($.isNullOrEmpty(val)) {
            return val;
        }
        if (val.length > 10) {
            return val.substr(0, 10);
        }
        return val;
    }
};