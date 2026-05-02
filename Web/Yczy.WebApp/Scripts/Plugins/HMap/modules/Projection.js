(function (root, factory) {
    if (typeof HMap.Module === 'object') {
        HMap.Module.Projection = factory();
    } else {
        root.Projection = factory();
    }
}(this, function () {
    var forEachPoint = function (func) {
        return function (input, opt_output, opt_dimension) {
            var len = input.length;
            var dimension = opt_dimension ? opt_dimension : 2;
            var output;
            if (opt_output) {
                output = opt_output;
            } else {
                if (dimension !== 2) {
                    output = input.slice();
                } else {
                    output = new Array(len);
                }
            }
            for (var offset = 0; offset < len; offset += dimension) {
                func(input, output, offset)
            }
            return output;
        };
    };

    var gcj02 = {};
    var PI = Math.PI,
        x_PI = PI * 3000.0 / 180.0,
        AXIS = 6378245.0,
        OFFSET = 0.00669342162296594323;

    function delta(wgLon, wgLat) {
        var dLat = transformLat(wgLon - 105.0, wgLat - 35.0);
        var dLon = transformLon(wgLon - 105.0, wgLat - 35.0);
        var radLat = wgLat / 180.0 * PI;
        var magic = Math.sin(radLat);
        magic = 1 - OFFSET * magic * magic;
        var sqrtMagic = Math.sqrt(magic);
        dLat = (dLat * 180.0) / ((AXIS * (1 - OFFSET)) / (magic * sqrtMagic) * PI);
        dLon = (dLon * 180.0) / (AXIS / sqrtMagic * Math.cos(radLat) * PI);
        return [dLon, dLat];
    }

    function transformLat(x, y) {
        var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
        ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
        ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
        ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
        return ret;
    }

    function transformLon(x, y) {
        var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
        ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
        ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
        ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
        return ret;
    }

    function outOfChina(lon, lat) {
        return !(lon > 72.004 && lon < 137.8347 && lat > 0.8293 && lat < 55.8271);
    }

    gcj02.toWGS84 = forEachPoint(function (input, output, offset) {
        var lng = input[offset];
        var lat = input[offset + 1];
        if (!outOfChina(lng, lat)) {
            var deltaD = delta(lng, lat);
            lng = lng - deltaD[0];
            lat = lat - deltaD[1];
        }
        output[offset] = lng;
        output[offset + 1] = lat;
    });

    gcj02.fromWGS84 = forEachPoint(function (input, output, offset) {
        var lng = input[offset];
        var lat = input[offset + 1];
        if (!outOfChina(lng, lat)) {
            var deltaD = delta(lng, lat);
            lng = lng + deltaD[0];
            lat = lat + deltaD[1];
        }
        output[offset] = lng;
        output[offset + 1] = lat;
    });

    gcj02.toBD09 = forEachPoint(function (input, output, offset) {
        var lng = input[offset];
        var lat = input[offset + 1];
        var z = Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * x_PI);
        var theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * x_PI);
        output[offset] = z * Math.cos(theta) + 0.0065;
        output[offset + 1] = z * Math.sin(theta) + 0.006;
    });

    gcj02.fromBD09 = forEachPoint(function (input, output, offset) {
        var lng = input[offset];
        var lat = input[offset + 1];
        var x = lng - 0.0065;
        var y = lat - 0.006;
        var z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * x_PI);
        var theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * x_PI);
        output[offset] = z * Math.cos(theta);
        output[offset + 1] = z * Math.sin(theta);
    });

    var RADIUS = 6378137,
        MAX_LATITUDE = 85.0511287798,
        RAD_PER_DEG = Math.PI / 180;

    var mercator = {};
    mercator.ll2smerc = forEachPoint(function (input, output, offset) {
        var lat = Math.max(Math.min(MAX_LATITUDE, input[offset + 1]), -MAX_LATITUDE);
        var sin = Math.sin(lat * RAD_PER_DEG);

        output[offset] = RADIUS * input[offset] * RAD_PER_DEG;
        output[offset + 1] = RADIUS * Math.log((1 + sin) / (1 - sin)) / 2;
    });

    mercator.smerc2ll = forEachPoint(function (input, output, offset) {
        output[offset] = input[offset] / RADIUS / RAD_PER_DEG;
        output[offset + 1] = (2 * Math.atan(Math.exp(input[offset + 1] / RADIUS)) - (Math.PI / 2)) / RAD_PER_DEG;
    });

    var projzh = {};
    /////////////////////GCJ02//////////////////////////
    projzh.ll2gmerc = function (input, opt_output, opt_dimension) {
        let output = gcj02.fromWGS84(input, opt_output, opt_dimension);
        return mercator.ll2smerc(output, output, opt_dimension);
    };

    projzh.gmerc2ll = function (input, opt_output, opt_dimension) {
        let output = mercator.smerc2ll(input, input, opt_dimension);
        return gcj02.toWGS84(output, opt_output, opt_dimension);
    };

    projzh.smerc2gmerc = function (input, opt_output, opt_dimension) {
        let output = mercator.smerc2ll(input, input, opt_dimension);
        output = gcj02.fromWGS84(output, output, opt_dimension);
        return mercator.ll2smerc(output, output, opt_dimension);
    };

    projzh.gmerc2smerc = function (input, opt_output, opt_dimension) {
        let output = mercator.smerc2ll(input, input, opt_dimension);
        output = gcj02.toWGS84(output, output, opt_dimension);
        return mercator.ll2smerc(output, output, opt_dimension);
    };

    ////////////////////Baidu////////////////////////////
    //百度墨卡托投影纠正矩阵
    var LLBAND = [75, 60, 45, 30, 15, 0],
        LL2MC = [[-0.0015702102444, 111320.7020616939, 1704480524535203, -10338987376042340, 26112667856603880, -35149669176653700, 26595700718403920, -10725012454188240, 1800819912950474, 82.5],
        [0.0008277824516172526, 111320.7020463578, 647795574.6671607, -4082003173.641316, 10774905663.51142, -15171875531.51559, 12053065338.62167, -5124939663.577472, 913311935.9512032, 67.5],
        [0.00337398766765, 111320.7020202162, 4481351.045890365, -23393751.19931662, 79682215.47186455, -115964993.2797253, 97236711.15602145, -43661946.33752821, 8477230.501135234, 52.5],
        [0.00220636496208, 111320.7020209128, 51751.86112841131, 3796837.749470245, 992013.7397791013, -1221952.21711287, 1340652.697009075, -620943.6990984312, 144416.9293806241, 37.5],
        [-0.0003441963504368392, 111320.7020576856, 278.2353980772752, 2485758.690035394, 6070.750963243378, 54821.18345352118, 9540.606633304236, -2710.55326746645, 1405.483844121726, 22.5],
        [-0.0003218135878613132, 111320.7020701615, 0.00369383431289, 823725.6402795718, 0.46104986909093, 2351.343141331292, 1.58060784298199, 8.77738589078284, 0.37238884252424, 7.45]];

    //百度墨卡托转回到百度经纬度纠正矩阵
    var MCBAND = [12890594.86, 8362377.87, 5591021, 3481989.83, 1678043.12, 0],
        MC2LL = [[1.410526172116255e-8, 0.00000898305509648872, -1.9939833816331, 200.9824383106796, -187.2403703815547, 91.6087516669843, -23.38765649603339, 2.57121317296198, -0.03801003308653, 17337981.2],
        [-7.435856389565537e-9, 0.000008983055097726239, -0.78625201886289, 96.32687599759846, -1.85204757529826, -59.36935905485877, 47.40033549296737, -16.50741931063887, 2.28786674699375, 10260144.86],
        [-3.030883460898826e-8, 0.00000898305509983578, 0.30071316287616, 59.74293618442277, 7.357984074871, -25.38371002664745, 13.45380521110908, -3.29883767235584, 0.32710905363475, 6856817.37],
        [-1.981981304930552e-8, 0.000008983055099779535, 0.03278182852591, 40.31678527705744, 0.65659298677277, -4.44255534477492, 0.85341911805263, 0.12923347998204, -0.04625736007561, 4482777.06],
        [3.09191371068437e-9, 0.000008983055096812155, 0.00006995724062, 23.10934304144901, -0.00023663490511, -0.6321817810242, -0.00663494467273, 0.03430082397953, -0.00466043876332, 2555164.4],
        [2.890871144776878e-9, 0.000008983055095805407, -3.068298e-8, 7.47137025468032, -0.00000353937994, -0.02145144861037, -0.00001234426596, 0.00010322952773, -0.00000323890364, 826088.5]];

    var baidu = {};
    baidu.getRange = function (cM, cL, T) {
        if (cL != null) cM = Math.max(cM, cL);
        if (T != null) cM = Math.min(cM, T);
        return cM;
    };
    baidu.getLoop = function (cM, cL, T) {
        while (cM > T) cM -= T - cL;
        while (cM < cL) cM += T - cL;
        return cM;
    };
    baidu.convert = function (cM, cN) {
        if (!cM || !cN) return;
        var T = cN[0] + cN[1] * Math.abs(cM[0]);
        var cL = Math.abs(cM[1]) / cN[9];
        var cO = cN[2] + cN[3] * cL + cN[4] * cL * cL + cN[5] * cL * cL * cL + cN[6] *
            cL * cL * cL * cL + cN[7] * cL * cL * cL * cL * cL + cN[8] * cL * cL * cL * cL * cL * cL;
        T *= (cM[0] < 0 ? -1 : 1);
        cO *= (cM[1] < 0 ? -1 : 1);
        return [T, cO];
    };
    baidu.ll2smerc = forEachPoint(function (input, output, offset) {
        var lng = baidu.getLoop(input[offset], -180, 180),
            lat = baidu.getRange(input[offset + 1], -74, 74), cN;
        for (var i = 0; i < LLBAND.length; i++) {
            if (lat >= LLBAND[i]) {
                cN = LL2MC[i];
                break;
            }
        }
        if (!cN) {
            for (var i = LLBAND.length - 1; i >= 0; i--) {
                if (lat <= -LLBAND[i]) {
                    cN = LL2MC[i]
                    break;
                }
            }
        }
        var cd = baidu.convert([lng, lat], cN);
        output[offset] = cd[0];
        output[offset + 1] = cd[1];
    });
    baidu.smerc2ll = forEachPoint(function (input, output, offset) {
        var lat = Math.abs(input[offset + 1]), cN;
        for (var i = 0; i < MCBAND.length; i++) {
            if (lat >= MCBAND[i]) {
                cN = MC2LL[i];
                break;
            }
        }
        var cd = baidu.convert([input[offset], input[offset + 1]], cN);
        output[offset] = cd[0];
        output[offset + 1] = cd[1];
    });

    projzh.ll2bmerc = function (input, opt_output, opt_dimension) {
        let output = gcj02.fromWGS84(input, null, opt_dimension);
        output = gcj02.toBD09(output, opt_output, opt_dimension)
        return baidu.ll2smerc(output, output, opt_dimension);
    };

    projzh.bmerc2ll = function (input, opt_output, opt_dimension) {
        let output = baidu.smerc2ll(input, input, opt_dimension);
        output = gcj02.fromBD09(output, output, opt_dimension);
        return gcj02.toWGS84(output, opt_output, opt_dimension);
    };

    projzh.smerc2bmerc = function (input, opt_output, opt_dimension) {
        let output = mercator.smerc2ll(input, input, opt_dimension);
        output = gcj02.fromWGS84(output, output, opt_dimension);
        output = gcj02.toBD09(output, output, opt_dimension);
        return baidu.ll2smerc(output, output, opt_dimension);
    };

    projzh.bmerc2smerc = function (input, opt_output, opt_dimension) {
        let output = baidu.smerc2ll(input, input, opt_dimension);
        output = gcj02.fromBD09(output, output, opt_dimension);
        output = gcj02.toWGS84(output, output, opt_dimension);
        return mercator.ll2smerc(output, output, opt_dimension);
    };

    return projzh;
}));
