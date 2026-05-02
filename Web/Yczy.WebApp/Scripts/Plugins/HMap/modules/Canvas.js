(function (root, Canvas) {
    if (typeof HMap.Module === 'object') {
        HMap.Module.Canvas = Canvas();
    } else {
        root.Canvas = Canvas();
    }
})(this, function () {
    var getRoundRectangle = function (opts) {
        var canvas = document.createElement("canvas");
        var v = opts.v || 0,
            w = opts.width,
            h = opts.height,
            b = opts.border || 0,
            r = opts.radius || h / 2.0;
        var ctx = canvas.getContext('2d');
        ctx.strokeStyle = opts.stroke || "rgba(0,0,0,0.6)";
        ctx.fillStyle = opts.fill || "rgba(255,255,255,.8)";
        ctx.lineWidth = b;
        ctx.beginPath();
        ctx.translate(b, b);
        ctx.moveTo(r + v, 0);
        ctx.lineTo(w - r, 0);
        ctx.arcTo(w, 0, w, r, r);
        ctx.lineTo(w, h - r);
        ctx.arcTo(w, h, w - r, h, r);
        ctx.lineTo(r + v, h);
        ctx.arcTo(v, h, v, r, r);
        ctx.lineTo(v, h / 2 - v / 2);
        ctx.lineTo(0, h / 2);
        ctx.lineTo(v, h / 2 + v / 2);
        ctx.lineTo(v, r);
        ctx.arcTo(v, 0, r + v, 0, r);
        ctx.stroke();
        ctx.fill();
        ctx.closePath();
        return canvas;
    };
    var drawText = function (canvas, opts) {
        var ctx = canvas.getContext('2d');
        ctx.font = opts.font || "12px 微软雅黑";
        ctx.strokeStyle = opts.stroke || "rgba(0,0,0,1)";
        ctx.fillStyle = opts.fill || "rgba(0,0,0,1)";
        ctx.beginPath();
        if (opts.type == "stroke")
            ctx.strokeText(opts.text, opts.x, opts.y);
        else
            ctx.fillText(opts.text, opts.x, opts.y);
        ctx.closePath();
    }
    var getPixelRatio = function (canvas) {
        if (!canvas) canvas = document.createElement("canvas");
        var ctx = canvas.getContext('2d');
        var dpr = window.devicePixelRatio || 1,
            bsr = ctx.webkitBackingStorePixelRatio ||
                ctx.mozBackingStorePixelRatio ||
                ctx.msBackingStorePixelRatio ||
                ctx.oBackingStorePixelRatio ||
                ctx.backingStorePixelRatio || 1;
        return dpr / bsr;
    }

    return {
        getRoundRectangle: getRoundRectangle,
        drawText: drawText,
        getPixelRatio: getPixelRatio
    };
});