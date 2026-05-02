$.pageLoad(function () {
    //Desktop.init();
});

var Desktop = {
    init: function () {
        var self = this;

        $('#main').delegate('.ui-sensor-name', 'click', function () {
            let data = $(this).data('info');
            $.openPage('查看监测数据', 'QueryData.html', null, data, 1200, 800);
        });

        self.initControls();
    },
    initControls: function () {
        var self = this;
        self.loadData();
    },
    loadData: function () {
        var self = this;
        var getInput = {
            "SkipCount": 0,
            "MaxResultCount": 100
        };
        $.ajax({
            showLoading: false,
            url: '../api/services/common/queryData/GetStationList',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    self.initStation(data.Result.Items);
                    setInterval(function () {
                        self.refreshData();
                    },30000);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    },
    initStation: function (data) {
        var self = this;
        var temp = $('#temp').html();
        var GroupIdList = [];
        $.each(data, function (i, m) {
            let StationName = m.StationName;
            let DivisionName = m.DivisionName;
            $.each(m.GroupList, function (j, n) {
                GroupIdList.push(n.Id);
                let UpdateTime = self.processTime(n.UpdateTime || '');
                let GroupName = n.GroupName;
                let FullName = StationName + '(' + GroupName + ')';
                let box = $(temp);
                box.find('.ui-station-name').html(FullName);
                box.find('.ui-station-division').html(DivisionName);
                box.find('.ui-station-time').html(UpdateTime);
                $.each(n.SensorList, function (k,p) {
                    let SensorName = p.SensorName;
                    let SensorCode = p.SensorCode;
                    //let Value = p.Value  || '-';
					let Value = (p.Value==null?'-':p.Value);
                    let Unit = p.Unit || '';
                    let row = box.find('tr').eq(k);
                    var info = {SensorName:SensorName,SensorCode:SensorCode,StationName:FullName,Unit:Unit};
                    row.find('.ui-sensor-name').html(SensorName).data('info',info);
                    row.find('.ui-sensor-value').html(Value).attr('key',SensorCode);
                    row.find('.ui-sensor-unit').html(Unit);
                })
                $('#main').append(box);
            });
        });
        $('#main').data('GroupIdList',GroupIdList);
    },
    processTime: function (val) {
        if ($.isNullOrEmpty(val)) {
            return val;
        }
        return val.substr(5, 11);
    },
    refreshData: function () {
        var self = this;
        var filterData = {
            "GroupIdList": $('#main').data('GroupIdList')
        };
        $.ajax({
            showLoading: false,
            url: '../api/services/common/queryData/GetRealtimeDataList',
            type: 'POST',
            data: JSON.stringify(filterData),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    if (data.Result.Items && data.Result.Items.length > 0) {
                        $.each(data.Result.Items, function (i, n) {
                            var selector = ".ui-sensor-value[key='" + n.SensorCode + "']";
                            //var val = n.Value || '-';
							let val = (n.Value==null?'-':n.Value);
                            let time = self.processTime(n.Time || '');
                            $(selector).html(val);
                            $(selector).parents('.ui-station').find('.ui-station-time').html(time);
                        });
                    }
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            }
        });
    }
};