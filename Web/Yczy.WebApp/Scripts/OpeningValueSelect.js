$.pageLoad(function () {
    OpeningValueSelect.init();
});

var OpeningValueSelect = {
    init: function () {
        var self = this;
        self.initControls();
    },
    initControls: function () {
        var self = this;

        $('#panel')._panel({
            fit: true,
            border: false,
            footer: '#footer'
        });

        $('.btnCustom')._linkbutton({
            onClick: function () {
                let val = parseInt($(this).attr('val'));
                let data = $.getPageData();
                data.OpeningValue = val;
                $.closePageAndCallback(data);
            }
        });

        $('#close')._linkbutton({
            onClick: function () {
                self.close();
            }
        });

        $.initControls();
        $.hidePageLoading();
    },
    close: function () {
        $.closePage();
    }
};
