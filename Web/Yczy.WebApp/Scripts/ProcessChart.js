$.pageLoad(function () {
    ProcessChart.init();
});

var ProcessChart = {
    init: function () {
        var self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        var self = this;
        $('#main')._layout({
            border: false,
            fit: true
        });
        $('#tree')._tree({
            onClick: function (node) {
                if (node.AuthType == "Default") {
                    if (node.StructureNo == null) {
                        return;
                    }
                    let structureName = encodeURIComponent(node.text || '');
                    let structureImage = encodeURIComponent(node.StructureImage || '350201/common.png');
                    let url = $.format(node.WebScadaUrl
                        , node.StationId
                        , node.StructureTypeId
                        , node.StructureNo
                        , structureName
                        , structureImage);
                    $('#page').attr('src', url);
                } else if (node.AuthType == "Cookie") {
                    if (node.WebScadaId == null) {
                        return;
                    }
                    let token = self.getToken();
                    let url = $.format(node.WebScadaUrl, token, node.WebScadaId)+'&_r='+Math.random().toString().substring(2);
					$('#page').attr('src', 'about:blank;');
					setTimeout(function(){
						$('#page').attr('src', url);
					},200);
                }
            }
        });

        $.initControls();
    },
    load: function () {
        var self = this;
        $('#stationList').combo({ editable: false, panelWidth: 'auto', panelHeight: 'auto', prompt: "请选择水质净化厂", label: '' });
        $('#dropdownModule').appendTo($('#stationList').combo('panel'));
        $('#dropdownModule .ui-station-link').click(function () {
            var text = $(this).text();
            var stationId = $(this).attr('stationId');
            $('#stationList').combo('setValue', stationId).combo('setText', text).combo('hidePanel');

            //重新加载
            let filterData = {
                "StationId": stationId,
                "SkipCount": 0,
                "MaxResultCount": 1000
            };
            $('#page').attr('src', 'about:blank');
            $.ajax({
                showLoading: false,
                url: '../api/services/common/publicQueryData/GetStructureList',
                data: JSON.stringify(filterData),
                contentType: 'application/json',
                type: 'POST',
                success: function (d) {
                    if (d.Success) {
                        $('#tree').tree('loadData', d.Result.Items);
                    } else {
                        $.alert('错误', d.Error == null ? '未知错误' : d.Error.Message, 'error');
                    }
                }
            });
        });
    },
    getToken: function () {
        let cookieVal = parent.document.cookie;
        let startIndex = cookieVal.indexOf('BMAP_SECKEY=');
        if (startIndex > -1) {
            startIndex += 12;
        } else {
            return '';
        }
        let token = cookieVal.substring(startIndex);
        let endIndex = token.indexOf(';')
        if (endIndex > 0) {
            token = token.substring(0, endIndex);
        }
        return token;
    }
};