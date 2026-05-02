$.pageLoad(function () {
    GeognameEdit.init();
});

var GeognameEdit = {
    oldData: {},
    init: function () {
        var self = this;
        self.initControls();
        //self.initMap();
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

        $('#DivisionCode')._combotreegrid({
            editable: false,
            prompt: '请选择',
            required: true,
            idField: 'code',
            treeField: 'name',
            textField: 'name',
            required: true,
            fitColumns: true,
            loader: function (param, success, error) {
                //var id = param.id || '-1';
                $.ajax({
                    showLoading: false,
                    url: '../api/services/common/division/GetAllDivision',
                    type: 'GET',
                    contentType: 'application/json',
                    success: function (data) {
                        if (data.Success) {
                            success({ total: data.Result.length, rows: data.Result });
                        } else {
                            $.alert('提示', data.Error.Message || '错误', 'error');
                        }
                    },
                    error: error
                });
            },
            columns: [[
                { field: 'name', title: '行政区划名称', width: 50 },
                { field: 'code', title: '行政区划代码', width: 50 }
            ]]
        });

        $('#CategoryCode')._combobox({
            required: true,
            editable: false,
            panelHeight: 200,
            groupField: 'group',
            data: [
                { text: '环岛路口', value: '23650', group: '交通运输附属设施' },
                { text: '桥梁', value: '23610', group: '交通运输附属设施' },
                { text: '隧道', value: '23620', group: '交通运输附属设施' },
                { text: '城市主干路', value: '23512', group: '道路街巷' },
                { text: '城市次干路', value: '23513', group: '道路街巷' },
                { text: '城市支路', value: '23514', group: '道路街巷' },
                { text: '城市快速路', value: '23511', group: '道路街巷' },
                { text: '高速', value: '23215', group: '公路' },
                { text: '国道', value: '23211', group: '公路' },
                { text: '省道', value: '23212', group: '公路' },
                { text: '县道', value: '23213', group: '公路' },
                { text: '乡道', value: '23214', group: '公路' },
                { text: '专用', value: '23216', group: '公路' }
            ],
            onChange: function (newVal, oldValue) {
                if (newVal == '23650') {
                    $('.ui-intersection').removeClass('ui-hide');
                } else {
                    $('.ui-intersection').addClass('ui-hide');
                }
            }
        });

        $('#StandardName')._textbox({
            prompt: '请输入，例如：中山路口',
            required: true
        });
        $('#FormerName')._textbox({
            prompt: '请输入'
        });


        $('#Address')._textbox({
            prompt: '请输入'
        });
        $('#IntersectionType')._combobox({
            prompt: '请输入',
            editable: false,
            panelHeight: 105,
            data: [
                { text: '十字路口', value: '十字路口' },
                { text: 'T型路口', value: 'T型路口' },
                { text: '特殊路口', value: '特殊路口' }
            ]
        });
        $('#DistrictBrigade')._combobox({
            prompt: '请输入',
            editable: false,
            panelHeight: 200,
            data: [
                { text: '萨尔图大队', value: '萨尔图大队' },
                { text: '龙凤大队', value: '龙凤大队' },
                { text: '让胡路大队', value: '让胡路大队' },
                { text: '红岗大队', value: '红岗大队' },
                { text: '大同大队', value: '大同大队' },
                { text: '肇州大队', value: '肇州大队' },
                { text: '肇源大队', value: '肇源大队' },
                { text: '林甸大队', value: '林甸大队' },
                { text: '杜尔伯特大队', value: '杜尔伯特大队' }
            ]
        });

        $('#ExistSchool')._checkbox({
            label: $('#labelOne'),
            checked: false
        });
        $('#ExistBusinessDistrict')._checkbox({
            label: $('#labelTwo'),
            checked: false
        });
        $('#ExistHospital')._checkbox({
            label: $('#labelThree'),
            checked: false
        });

        $('#Pinyin')._textbox({});
        $('#MinorityLanguageName')._textbox({});

        $('#LocationWkt')._webmap({ name: 'LocationWkt', value: '', fit: true });
        $('#editLocationWkt')._linkbutton({
            width: 76,
            onClick: function () {
                var data = $('#LocationWkt').webmap('getValue');
                $.openPage('编辑空间位置', 'MapEdit.html', self.setLocationWkt, data, 1200, 600);
            }
        });

        $('#Origin,#Meaning,#History,#Overview')._textbox({
            multiline: true,
            height: 80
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

        $('#createRecord')._linkbutton({
            onClick: function () {
                self.createRecord();
            }
        });

        $('#Attachment')._simpleuploader({
            url: '../api/File/PostFile',
            formData: { DataKey: 'Geogname.Attachment' },
            multiple: false,
            extensions: 'png,jpg,mp4',
            mimeTypes: 'image/png,image/jpeg,video/mp4'
        });

        $('#PipeNetworkPicture')._simpleuploader({
            url: '../api/File/PostFile',
            formData: { DataKey: 'Geogname.Picture' },
            multiple: false,
            extensions: 'png,jpg,mp4',
            mimeTypes: 'image/png,image/jpeg,video/mp4'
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

        $('#createConstruction')._linkbutton({
            onClick: function () {
                self.createConstruction();
            }
        });
        $('#updateConstruction')._linkbutton({
            onClick: function () {
                self.updateConstruction();
            }
        });
        $('#removeConstruction')._linkbutton({
            onClick: function () {
                self.removeConstruction();
            }
        });

        $.initControls();
    },
    load: function () {
        var self = this;
        if (!self.isUpdated()) {
            $.hidePageLoading();
            return;
        }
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
    save: function () {
        if (!$('#mainForm').form('validate')) {
            return;
        }
        var self = this;
        var postData = $('#mainForm').form('get');
        postData.DivisionName = $('#DivisionCode').combobox('getText');
        postData.CategoryName = $('#CategoryCode').combobox('getText');

        postData.UpdatedMultimediaList = [];
        postData.RemovedMultimediaList = [];
        postData.UpdatedMultimediaList = postData.UpdatedMultimediaList.concat($('#Attachment').simpleuploader('getUpdatedList'));
        postData.UpdatedMultimediaList = postData.UpdatedMultimediaList.concat($('#Picture').simpleuploader('getUpdatedList'));
        postData.UpdatedMultimediaList = postData.UpdatedMultimediaList.concat($('#PipeNetworkPicture').simpleuploader('getUpdatedList'));

        postData.RemovedMultimediaList = postData.RemovedMultimediaList.concat($('#Attachment').simpleuploader('getRemovedList'));
        postData.RemovedMultimediaList = postData.RemovedMultimediaList.concat($('#Picture').simpleuploader('getRemovedList'));
        postData.RemovedMultimediaList = postData.RemovedMultimediaList.concat($('#PipeNetworkPicture').simpleuploader('getRemovedList'));

        postData.ConstructionCreatedList = $('#Construction').datagrid('getChanges', 'inserted');
        postData.ConstructionUpdatedList = $('#Construction').datagrid('getChanges', 'updated');
        postData.ConstructionRemovedList = $('#Construction').datagrid('getChanges', 'deleted');

        $.ajax({
            showLoading: true,
            url: self.getSaveUrl(),
            type: 'POST',
            data: JSON.stringify(postData),
            contentType: 'application/json',
            success: function (d) {
                if (d.Success) {
                    $.show('操作成功');
                    self.closeAndCall();
                }
            }
        });
    },
    reset: function () {
        var self = this;
        if ($.isEmptyObject(self.oldData)) {
            $('#mainForm').form('reset');
        } else {
            $('#mainForm').form('reset');
            $('#mainForm').form('load', self.oldData);
        }
    },
    close: function () {
        var self = this;
        $.closePage(self.getPageName());
    },
    closeAndCall: function () {
        var self = this;
        $.closePageAndCallback();
    },
    isUpdated: function () {
        var id = $.request('id');
        if ($.isNullOrEmpty(id)) {
            return false;
        }
        return true;
    },
    getPageName() {
        var self = this;
        var pageName = self.isUpdated() ? '编辑地名' : '新建地名';
        return pageName;
    },
    getSaveUrl() {
        var self = this;
        var saveUrl = self.isUpdated() ? '../api/services/common/geogname/Update' : '../api/services/common/geogname/Create';
        return saveUrl;
    },
    setLocationWkt: function (data) {
        $('#LocationWkt').webmap('setValue', data);
    },
    createConstruction: function () {
        $.openPage('新建建设改造信息', 'ConstructionEdit.html', function (d) {
            d.GeognameId = $('#Id').val();
            $('#Construction').datagrid('appendRow', d);
        }, null, 1100, 500);
    },
    updateConstruction: function () {
        var row = $('#Construction').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }

        $.openPage('编辑建设改造信息', 'ConstructionEdit.html?id=' + row.Id, function (d, inputRow) {
            var index = $('#Construction').datagrid('getRowIndex', inputRow);
            $('#Construction').datagrid('updateRow', { index: index, row: d });
        }, row, 1100, 500);
    },
    removeConstruction: function () {
        var row = $('#Construction').datagrid('getSelected');
        if (row == null) {
            $.alert('警告', '未选中一行', 'warning');
            return;
        }
        $.confirm('确认', '您确认要删除选中的记录吗？', function (r) {
            if (r) {
                var index = $('#Construction').datagrid('getRowIndex', row);
                $('#Construction').datagrid('deleteRow', index);
            }
        });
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