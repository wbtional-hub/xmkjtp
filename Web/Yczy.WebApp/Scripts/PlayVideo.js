$(function () {
    init();
});

function init() {
    var data = $.getPageData('查看监控视频');
    if (data) {
        $('#ifr').attr('src', data.url);
    }
}