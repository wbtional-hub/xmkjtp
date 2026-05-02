$.pageLoad(function () {
    WaterSupplyStation.init();
});

let WaterSupplyStation = {
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        var self = this;
        $('#wrapper')._layout({
            border: false,
            fit: true
        });

        $('#tabs')._tabs({
            fit: true,
            border: false,
            showHeader: false
        });

        $.each(self.data, function (i, m) {
            let html = $.format('<div><a class="ui-left-col-link" href="javascript:void(0);" station="{0}" diagramList="{1}" >{0}</a></div>', m.station, m.diagramList.join(','));
            $('#menu').append(html);
        });

        $('.ui-left-col-link').click(function () {
            let station = $(this).attr('station');
            let diagramList = $(this).attr('diagramList').split(',');
            self.clearTab();
            $.each(diagramList, function (i, m) {
                let title = '未知';
                if (m.indexOf('process') > -1) {
                    title = '工艺图';
                } else if (m.indexOf('table') > -1) {
                    title = '表格图';
                }
                self.addTab(title, $.format('RealtimePage.html?station={0}&diagram={1}', station, m), i == 0);
            });

            $('.ui-left-col-link').not(this).removeClass('ui-left-col-link-selected');
            $(this).addClass('ui-left-col-link-selected');
        });

        $('#submen').delegate('.ui-right-col-link', 'click', function () {
            let index = $(this).index();
            $('#tabs').tabs('select', index);
            $('.ui-right-col-link').not(this).removeClass('ui-right-col-link-selected');
            $(this).addClass('ui-right-col-link-selected');
        });

        $.initControls();
        $.hidePageLoading();
        self.showPages();
    },
    showPages: function () {
        $('.ui-left-col-link:first').click();
    },
    addTab: function (title, url, selected) {
        $('#submen').append($.format('<a class="ui-right-col-link {1}" href="javascript:void(0);">{0}</a>', title, selected ? "ui-right-col-link-selected" : ""));
        $('#tabs').tabs('add', {
            title: title,
            content: $.format('<iframe style="display:block;width:100%;height:100%;border:none;" src="{0}" frameborder="0"></iframe>', url),
            selected: selected
        });
    },
    clearTab: function () {
        $('#submen').empty();
        let tabs = $('#tabs').tabs('tabs').length;
        for (; tabs > 0; tabs--) {
            $('#tabs').tabs('close', tabs - 1);
        }
    }, data: [
        { station: '江东泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '埔仔泵站', diagramList: ['processDiagram', 'processDiagram2', 'processDiagram3', 'tableDiagram'] },
        { station: '兑山泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '北引泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '集美水源站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '集翔泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '金山泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '安兜泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '金尚泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '莲花泵站', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '高殿水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '莲坂水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '集美水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '杏林水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '海沧水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '西山水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '同安梅山水厂', diagramList: ['processDiagram', 'tableDiagram'] },
        { station: '翔安水厂', diagramList: ['processDiagram', 'tableDiagram'] }
    ]
};
