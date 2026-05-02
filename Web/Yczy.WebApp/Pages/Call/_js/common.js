var commonOpt = {
	getArgumentarray: function(url, key) {
		url = url.split("#")[0];
		var elements = url.split("?");
		if (elements.length == 2) {
			var arguments = elements[1].split("&");
			for (var i = 0; i < arguments.length; i++) {
				var argument = arguments[i].split("=");
				if (argument[0] == key)
					return argument[1];
			}
		}
		return null;
	},
	getQueryString: function(name) {
		var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i");
		var r = window.location.search.substr(1).match(reg);
		if (r != null) {
			return unescape(r[2]);
		}
		return null;
	},
	getQueryStringAndDecode: function(name) {
		var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
		var r = decodeURI(window.location.search).substr(1).match(reg);
		if (r != null) return unescape(r[2]);
		return null;
	},
	muiToast: function(msg) {
		mui.toast(msg, {
			duration: 'long',
			type: 'div'
		});
	},
	muiToast: function(msg, callback) {
		mui.toast(msg, {
			duration: 'long',
			type: 'div'
		});
		if (callback) {
			setTimeout(function() {
				callback();
			}, 1000);
		}
	},
	// 自定义数据字典
	dictionaryData: function() {
		this.keys = [];
		this.values = [];
		this.add = function(key, value) {
			if (key != null && value != null) {
				if (this.finekey(key) != null) {
					if (this.finevalue(key, value) == null)
						this.finekey(key).push(value);
				} else {
					this.keys.push(key);
					var data = [];
					data.push(value);
					this.values.push(data);
				}
			}
		};
		this.finekey = function(key) {
			for (var i = 0; i < this.keys.length; i++) {
				if (this.keys[i] == key) {
					return this.values[i];
				}
			}
			return null;
		};
		this.finevalue = function(key, value) {
			var values = this.finekey(key);
			for (var i = 0; i < values.length; i++) {
				if (values[i] == value) {
					return values[i];
				}
			}
			return null;
		};
		this.removekey = function(key) {
			for (var i = 0, plen = this.keys.length; i < plen; i++) {
				if (this.keys[i] == key) {
					this.keys.splice(i, 1);
					this.values.splice(i, 1);
					break;
				}
			}
		};
	},
	//isNotSecret 坐标不加密:true
	formatCoord: function(wkt, isNotSecret, strZbSecret) {
		var regExes = {
			'typeStr': /^\s*(\w+)\s*\(\s*(.*)\s*\)\s*$/,
			'spaces': /\s+/,
			'parenComma': /\)\s*,\s*\(/,
			'doubleParenComma': /\)\s*\)\s*,\s*\(\s*\(/, // can't use {2} here
			'trimParens': /^\s*\(?(.*?)\)?\s*$/
		};
		var fixedLen = 6;
		var parse = {
			"point": function(str) {
				var c = $.trim(str).split(regExes.spaces);
				var x = c[0],
					y = c[1];
				if (x.length > 10) {
					x = parseFloat(x).toFixed(fixedLen);
				}
				if (y.length > 9) {
					y = parseFloat(y).toFixed(fixedLen);
				}
				if (!isNotSecret) {
					x = toSecret.repToSecret(x);
					y = toSecret.repToSecret(y);
				}
				return x + "," + y;
			},
			"linestring": function(str) {
				var points = $.trim(str).split(',');
				var components = [];
				for (var i = 0, len = points.length; i < len; ++i) {
					components.push(parse.point.apply(this, [points[i]]));
				}
				return components.join(';');
			},
			"multilinestring": function(str) {
				var line;
				var lines = $.trim(str).split(regExes.parenComma);
				var components = [];
				for (var i = 0, len = lines.length; i < len; ++i) {
					line = lines[i].replace(regExes.trimParens, '$1');
					components.push(parse.linestring.apply(this, [line]));
				}
				return components.join('|');
			},

			"multipoint": function(str) {
				var point;
				var points = $.trim(str).split(',');
				var components = [];
				for (var i = 0, len = points.length; i < len; ++i) {
					point = points[i].replace(regExes.trimParens, '$1');
					components.push(parse.point.apply(this, [point]));
				}
				return components.join("|");
			},
			"polygon": function(str) {
				var ring, linestring, linearring;
				var rings = $.trim(str).split(regExes.parenComma);
				var components = [];
				for (var i = 0, len = rings.length; i < len; ++i) {
					ring = rings[i].replace(regExes.trimParens, '$1');
					linestring = parse.linestring.apply(this, [ring]);
					components.push(linestring);
				}
				return components.join("|");
			},
			"multipolygon": function(str) {
				var polygon;
				var polygons = $.trim(str).split(regExes.doubleParenComma);
				var components = [];
				for (var i = 0, len = polygons.length; i < len; ++i) {
					polygon = polygons[i].replace(regExes.trimParens, '$1');
					components.push(parse.polygon.apply(this, [polygon]));
				}
				return components.join(" ");
			}
		};
		var toSecret = { //dyh 坐标部分为*
			"repToSecret": function(value) {
				var startIndex = value.indexOf(".") + 3;
				value = value.substring(0, startIndex) + "****";
				return value;
			}
		};
		var type, str;
		if (wkt != null) {
			wkt = wkt.replace(/[\n\r]/g, " ");
			var matches = regExes.typeStr.exec(wkt);
			if (matches) {
				type = matches[1].toLowerCase();
				str = matches[2];
				if (parse[type]) {
					return parse[type].apply(this, [str]);
				}
			}
		}
		//dyh 2017-8-14
		if (strZbSecret != null) {
			var zbSec = [];
			var strArray = strZbSecret.split(' ');
			for (var i = 0; i < strArray.length; i++) {
				var pointArray = strArray[i].split(';');
				var pointSec = [];
				for (var j = 0; j < pointArray.length; j++) {
					var temp = parse['point'](pointArray[j].replace(",", " "));
					pointSec.push(temp);
				}
				zbSec.push(pointSec.join(";"));
			}
			return zbSec.join(" ");
		}
		return "";
	},
	//高德地图导航
	naviMap: function(srcLon, srcLat, srcName, dstLon, dstLat, detName) {
		var me = this;
		var url = 'https://m.amap.com/navigation/carmap/saddr=' + srcLon + ',' + srcLat + ',' + srcName +
			'&daddr=' + dstLon + ',' + dstLat + ',' + detName;
		me.openWindow(url);
	},
	openSysMap: function(dstLon, dstLat, des, srcLon, srcLat) {
		var dst = new plus.maps.Point(dstLon, dstLat); //导航目的地坐标
		var src = new plus.maps.Point(srcLon, srcLat); //导航起始地
		plus.maps.openSysMap(dst, des, src);
	},
	locationUrl: function(url) {
		window.location.href = url;
	},
	openWindow: function(url, id, createNew, waiting) {
		var ary = url.split('?');

		if (ary.length > 1) {
			url += '&ver=' + parseFloat(Math.random()).toFixed(2);
		} else {
			url += '?ver=' + parseFloat(Math.random()).toFixed(2);
		}
		url += '&showmenu=false&dd_full_screen=true';
		if (!id) {
			var startIdx = url.lastIndexOf('/');
			var endIdx = url.indexOf('?');
			id = url.substring(startIdx, endIdx - startIdx - 1);
		}
		mui.openWindow({
			url: url,
			id: id || url,
			createNew: createNew || true,
			show: {
				autoShow: true, //页面loaded事件发生后自动显示，默认为true
				aniShow: "slide-in-right", //页面显示动画，默认为”slide-in-right“；
				duration: "100" //页面动画持续时间，Android平台默认100毫秒，iOS平台默认200毫秒；
			},
			waiting: {
				autoShow: waiting || true, //自动显示等待框，默认为true
				title: '正在加载...' //等待对话框上显示的提示内容
			}
		});
	},
	subpagesMap: function(coords) {
		if (!coords) {
			coords = '';
		}
		mui.init({
			subpages: [{
				url: 'doorMap.html?coords=' + coords,
				id: 'doorMap',
				styles: {
					top: '45px', //mui标题栏默认高度为45px；
					bottom: '0px', //默认为0px，可不定义；
					height: '200px',
					width: '100%'
				}
			}]
		});
	},
	replaceImgSrc: function(str, serverUrl) {
		if (str == null || str == "") {
			return "";
		}
		//思路分两步：作者（yanue）.
		//1，匹配出图片img标签（即匹配出所有图片），过滤其他不需要的字符
		//2.从匹配出来的结果（img标签中）循环匹配出图片地址（即src属性）
		//匹配图片（g表示匹配所有结果i表示区分大小写）
		var imgReg = /<img.*?(?:>|\/>)/gi;
		//匹配src属性
		var srcReg = /src=[\'\"]?([^\'\"]*)[\'\"]?/i;
		var arr = str.match(imgReg);
		//所有已成功匹配图片的数组
		for (var i = 0; arr != null && i < arr.length; i++) {
			var src = arr[i].match(srcReg);
			//先替换img
			if (src && src.input && src.input.toLowerCase().indexOf('<img') > -1) {
				var input = src.input.replace('<img', '<img data-preview-src="" data-preview-group="1" ');
				str = str.replace(src.input, input);
			}
			//获取图片地址
			if (src[1]) {
				if (src[1].indexOf("http") < 0) {
					var tempSrc = serverUrl + src[1];
					if (str) {
						str = str.replace(src[1], tempSrc);
					}
				}
			}
		}
		//匹配href的链接
		if (str) {
			var b = /<a([\s]+|[\s]+[^<>]+[\s]+)href=(\"([^<>"\']*)\"|\'([^<>"\']*)\')[^<>]*>/gi;
			var s = str.toLowerCase().match(b);
			//alert(s.length);
			for (var j = 0; s && j < s.length; j++) {
				var ss = s[j].toLowerCase().match(b);
				//console.log(ss);
				var hf = RegExp.$3 + RegExp.$4;
				if (hf.indexOf("http") < 0) {
					var tempHf = serverUrl + hf;
					if (str) {
						str = str.replace(hf, tempHf);
					}
				}
			}
		}

		return str;
	},
	findPosY: function(obj) { //obj为所要计算的元素,可用id或class获取
		var top = 0
		if (obj.offsetParent) {
			do {
				top += obj.offsetTop
			} while (obj = obj.offsetParent)
			return top;
		}
	},
	noFindImg: function(event, root, img) {
		if (!root) {
			root = '../../';
		}
		if (!img) {
			img = '_css/images/default.png';
		}
		var imgSrc = root + img;
		event.src = imgSrc;
		$(event).attr('data-preview-src', imgSrc);
		event.onerror = null;
	},
	// 格式化时长字符串，格式为"HH:MM:SS"
	timeToStr: function(ts) {
		var me = this;
		if (isNaN(ts)) {
			return "--:--:--";
		}
		var h = parseInt(ts / 3600);
		var m = parseInt((ts % 3600) / 60);
		var s = parseInt(ts % 60);
		return (me.ultZeroize(h) + ":" + me.ultZeroize(m) + ":" + me.ultZeroize(s));
	},
	// 格式化日期时间字符串，格式为"YYYY-MM-DD HH:MM:SS"
	dateToStr: function(d) {
		var me = this;
		return (d.getFullYear() + "-" + me.ultZeroize(d.getMonth() + 1) + "-" + me.ultZeroize(d.getDate()) +
			" " +
			me.ultZeroize(d.getHours()) + ":" + me.ultZeroize(d.getMinutes()) + ":" + me.ultZeroize(d
				.getSeconds()));
	},
	/**
	 * zeroize value with length(default is 2).
	 * @param {Object} v
	 * @param {Number} l
	 * @return {String} 
	 */
	ultZeroize: function(v, l) {
		var z = "";
		l = l || 2;
		v = String(v);
		for (var i = 0; i < l - v.length; i++) {
			z += "0";
		}
		return z + v;
	},
	//时间差 字符串
	timeFn: function(d1, d2) { //di作为一个变量传进来
		//如果时间格式是正确的，那下面这一步转化时间格式就可以不用了
		var dateBegin = new Date(d1.replace(/-/g, "/")); //将-转化为/，使用new Date
		var dateEnd = new Date(d2.replace(/-/g, "/"));
		var dateDiff = dateEnd.getTime() - dateBegin.getTime(); //时间差的毫秒数
		var dayDiff = Math.floor(dateDiff / (24 * 3600 * 1000)); //计算出相差天数
		var leave1 = dateDiff % (24 * 3600 * 1000); //计算天数后剩余的毫秒数
		var hours = Math.floor(leave1 / (3600 * 1000)); //计算出小时数
		//计算相差分钟数
		var leave2 = leave1 % (3600 * 1000); //计算小时数后剩余的毫秒数
		var minutes = Math.floor(leave2 / (60 * 1000)); //计算相差分钟数
		//计算相差秒数
		var leave3 = leave2 % (60 * 1000); //计算分钟数后剩余的毫秒数
		var seconds = Math.round(leave3 / 1000);
		//console.log("相差" + dayDiff + "天 " + hours + "小时 " + minutes + "分钟 " + seconds + "秒");
		//console.log(dateDiff + "时间差的毫秒数", dayDiff + "计算出相差天数", leave1 + "计算天数后剩余的毫秒数"
		//, hours + "计算出小时数", minutes + "计算相差分钟数", seconds + "计算相差秒数");
		var result = '';
		if (parseInt(dayDiff) > 0) {
			result += dayDiff + '天';
		}
		if (parseInt(hours) > 0) {
			result += hours + '时';
		}
		if (parseInt(minutes) > 0) {
			result += minutes + '分';
		}
		if (parseInt(seconds) > 0) {
			result += seconds + '秒';
		}
		return result;
	},
	plusExit: function() {
		var _toast = false;
		mui.back = function() {
			if (!_toast || !_toast.isVisible()) {
				_toast = mui.toast('再按一次返回键退出', {
					duration: 'long',
					type: 'div'
				});
			} else {
				plus.runtime.quit();
			}
		};
	},
	oldMuiBack: null,
	muiBack: function(callback) {
		var me = this;
		me.oldMuiBack = mui.back;
		mui.back = function() {
			if (callback) {
				callback();
			} else {
				me.oldMuiBack();
			}
		}
	},
	getTotalSencond: function(totalSecond) {
		var time = totalSecond;
		time = time / 60.0;
		if (time > 60) {
			time = time / 60;
			time = time.toFixed(2) + " 小时";
		} else {
			time = (time <= 0 ? '0' : time.toFixed(1)) + " 分钟";
		}
		return time;
	},
	getDistance: function(totalLength) {
		var distance = totalLength;
		if (distance && distance == 0) {
			distance = (distance <= 0 ? '0' : Math.ceil(distance)) + " 米";
		} else if (distance < 1000.0) {
			distance = (distance <= 0 ? '0' : distance.toFixed(2)) + " 米";
		} else if (distance > 1000.0) {
			distance = (distance / 1000).toFixed(2) + " 公里";
		}
		return distance;
	}
};
/////地图定位
var mapLocationOpt = {
	//采用百度定位获取坐标
	getLocation: function(successCallback, errorCallback) {
		//console.log("定位");
		var me = this;
		plus.geolocation.getCurrentPosition(function(position) {
			me.geoInf(position, successCallback, errorCallback);
		}, function(e) {
			//获取坐标失败错误记录            
			console.log("监听位置变化信息失败：" + e.message);
			if (errorCallback) {
				errorCallback();
			}
		}, {
			enableHighAccuracy: true,
			geocode: false,
			provider: 'baidu',
			coordsType: 'bd09ll',
			timeout: 10000
		});
	},
	geoInf: function(position, successCallback, errorCallback) {
		var codns = position.coords; //获取地理坐标信息；
		var lat = codns.latitude; //获取到当前位置的纬度；
		var longt = codns.longitude; //获取到当前位置的经度
		var accuracy = codns.accuracy; //获取到当前位置的精度
		accuracy = parseInt(accuracy);
		if (longt == null || longt == "" || lat == null || lat == "" ||
			accuracy == null || accuracy < 0) {
			if (errorCallback) {
				errorCallback();
			}
			return;
		}
		longt = parseFloat(longt).toFixed(6);
		lat = parseFloat(lat).toFixed(6);
		//console.log('geoInf:' + longt + ',' + lat);
		var xy = bd09togcj02(longt, lat);
		var rxy = gcj02towgs84(xy[0], xy[1]);
		var rx = parseFloat(parseFloat(rxy[0]).toFixed(6));
		var ry = parseFloat(parseFloat(rxy[1]).toFixed(6));
		if (successCallback) {
			successCallback(rx, ry, accuracy);
		}
	},
	watchId: null,
	watchPos: function(cbSuccessFun, cbErrorFun) {
		var me = this;
		me.cb = cbSuccessFun;
		//console.log('监测定位1：' + me.watchId);
		if (me.watchId) {
			return;
		}
		me.watchId = plus.geolocation.watchPosition(function(p) {
			me.geoInf(p, cbSuccessFun);
		}, function(e) {
			//me.writeError("监听位置变化信息失败：" + e.message);
			console.log("监听位置变化信息失败：" + e.message);
			if (cbErrorFun) {
				me.clearWatch();
				me.watchPos(cbSuccessFun, cbErrorFun);
			}
		}, {
			enableHighAccuracy: true,
			geocode: false,
			provider: 'baidu',
			coordsType: 'bd09ll',
			timeout: 10000
		});
		//console.log('监测定位2：' + me.watchId);
	},
	clearWatch: function() {
		var me = this;
		if (me.watchId) {
			plus.geolocation.clearWatch(me.watchId);
			me.watchId = null;
		}
	},
	Earth_Radius: 6378137,
	PI: 3.1415926535897932384626,
	getDistance: function(_lon, _lat, lon, lat) {
		var me = this;
		var radLat1 = lat / 180.0 * me.PI;
		var radLng1 = lon / 180.0 * me.PI;
		var radLat2 = _lat / 180.0 * me.PI;
		var radLng2 = _lon / 180.0 * me.PI;
		var a = radLat1 - radLat2;
		var b = radLng1 - radLng2;
		var result = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) + Math.cos(radLat1) * Math.cos(
			radLat2) * Math.pow(Math.sin(b / 2), 2))) * me.Earth_Radius;
		return result;
	},
	isChinaPoint: function(lon, lat) { //是否在中国境内
		var x1 = 73.620049;
		var y1 = 3.853726;
		var x2 = 134.768463;
		var y2 = 53.553741;
		if (lon) {
			lon = parseFloat(lon);
		}
		if (lat) {
			lat = parseFloat(lat);
		}
		if (x1 <= lon && lon <= x2 && y1 <= lat && lat <= y2) {
			return true;
		}
		return false;
	},
	isOpenGPS: function(notTip) {
		var me = this;
		if (plus.os.name == "Android") {
			var context = plus.android.importClass("android.content.Context");
			var locationManager = plus.android.importClass("android.location.LocationManager");
			var main = plus.android.runtimeMainActivity();
			var mainSvr = main.getSystemService(context.LOCATION_SERVICE);
			var androidIsOpen = mainSvr.isProviderEnabled(locationManager.GPS_PROVIDER);
			if (androidIsOpen) {
				commonOpt.muiToast('GPS是打开状态');
				return true;
			} else {
				if (notTip) {
					return false;
				} else {
					mui.confirm('请手动开启GPS，是否打开手机GPS界面？', BaseCfg.ConfirmMsg, ['否', '是'], function(e) {
						if (e.index == 1) {
							me.openGPS();
						}
					}, 'div');
				}
			}
		}
		return false;
	},
	openGPS: function() {
		var main = plus.android.runtimeMainActivity(); //获取activity
		var Intent = plus.android.importClass('android.content.Intent');
		var settings = plus.android.importClass('android.provider.Settings');
		var intent = new Intent(settings.ACTION_LOCATION_SOURCE_SETTINGS); //可设置表中所有Action字段
		main.startActivity(intent);
	},
	inCityArea: function(lon, lat, bound) {
		if (!bound) {
			bound = BaseCfg.CityAreaBound;
		}
		var x1 = bound[0];
		var y1 = bound[1];
		var x2 = bound[2];
		var y2 = bound[3];
		if (lon) {
			lon = parseFloat(lon);
		}
		if (lat) {
			lat = parseFloat(lat);
		}
		if (x1 <= lon && lon <= x2 && y1 <= lat && lat <= y2) {
			return true;
		}
		return false;
	}
};
/////end地图定位
//验证
var formValidateOpt = {
	checkdata: [],
	formData: null,
	vilidateData: [],
	validate: function(_checkdata, _data, callback) {
		this.checkdata = _checkdata;
		this.vilidateData = JSON.parse(JSON.stringify(_checkdata));
		this.formData = _data;
		this._assignData();
		this._have_empty(this.vilidateData, callback);
	},
	_assignData: function() { //赋值
		var data = this.formData;
		var me = this;
		for (var i = 0; i < me.checkdata.length; i++) {
			var key = me.checkdata[i].inspect;
			me.vilidateData[i].inspect = data[key];
		}
	},
	// 判定是否合规
	_have_empty: function(arr, callback) {
		var me = this;
		for (var i = 0; i < arr.length; i++) {
			var data = arr[i].inspect;
			var reg = arr[i].reg;
			var msg = arr[i].msg;
			var msg1 = arr[i].msg1;
			var required = arr[i].required;
			if (data && reg) { // 有值并且有规则执行验证
				var regResult = false;
				switch (reg) {
					case 'mobile':
						regResult = me.mobileVilidate(data);
						break;
					case 'payPercentage':
						regResult = me.payPercentage(data);
						break;
					case 'positiveRealNumberReg':
						regResult = me.positiveRealNumberReg(data);
						break;
					case 'numReg':
						regResult = me.numReg(data);
						break;
					case 'idcard':
						regResult = me.idCardReg(data);
						break;
					default:
						var reg = new RegExp(reg);
						regResult = reg.test(data);
						break;
				}
				if (!regResult) {
					if (msg1) {
						commonOpt.muiToast(msg1);
					} else {
						commonOpt.muiToast(msg);
					}
					break;
				}
			} else if (!data && required) {
				commonOpt.muiToast(msg);
				break;
			}
			if (i == arr.length - 1 && callback) {
				callback();
			}
		}
	},
	//明细列表验证
	vilidateDetailList: function(detailCheckData, detailListData, callback) {
		var me = this;
		var isBreak = false;
		for (var i = 0; detailListData && i < detailListData.length; i++) {
			for (var j = 0; detailCheckData && j < detailCheckData.length; j++) {
				var key = detailCheckData[j].inspect;
				var msg = detailCheckData[j].msg;
				var msg1 = detailCheckData[j].msg1;
				var required = detailCheckData[j].required;
				var reg = detailCheckData[j].reg;
				var data = detailListData[i][key];
				if (!data && required) {
					commonOpt.muiToast(msg);
					isBreak = true;
					break;
				} else if (data && reg) {
					var regResult = false;
					switch (reg) {
						case 'mobile':
							regResult = me.mobileVilidate();
							break;
						case 'payPercentage':
							regResult = me.payPercentage(data);
							break;
						case 'positiveRealNumberReg':
							regResult = me.positiveRealNumberReg(data);
							break;
						case 'numReg':
							regResult = me.numReg(data);
							break;
						default:
							var reg = new RegExp(reg);
							regResult = reg.test(data);
							break;
					}
					if (!regResult) {
						if (msg1) {
							commonOpt.muiToast(msg1);
						} else {
							commonOpt.muiToast(msg);
						}
						isBreak = true;
						break;
					}
				}
			}
			if (isBreak) {
				break;
			}
			if (i == detailListData.length - 1) {
				if (callback) {
					callback();
				}
			}
		}
	},
	//数据中的json验证
	vilidateDataJson: function(jsonCheckData, dataJson, callback) {
		var me = this;
		var isBreak = false;
		for (var key in dataJson) {
			for (var j = 0; jsonCheckData && j < jsonCheckData.length; j++) {
				var key = jsonCheckData[j].inspect;
				var msg = jsonCheckData[j].msg;
				var msg1 = jsonCheckData[j].msg1;
				var required = jsonCheckData[j].required;
				var reg = jsonCheckData[j].reg;
				var data = dataJson[key];
				if (!data && required) {
					commonOpt.muiToast(msg);
					isBreak = true;
					break;
				} else if (data && reg) {
					var regResult = false;
					switch (reg) {
						case 'mobile':
							regResult = me.mobileVilidate();
							break;
						case 'payPercentage':
							regResult = me.payPercentage(data);
							break;
						case 'positiveRealNumberReg':
							regResult = me.positiveRealNumberReg(data);
							break;
						case 'numReg':
							regResult = me.numReg(data);
							break;
						default:
							var reg = new RegExp(reg);
							regResult = reg.test(data);
							break;
					}
					if (!regResult) {
						if (msg1) {
							commonOpt.muiToast(msg1);
						} else {
							commonOpt.muiToast(msg);
						}
						isBreak = true;
						break;
					}
				}
			}
			if (isBreak) {
				break;
			}
		}
		if (!isBreak && callback) {
			callback();
		}
	},
	//手机 电话校验
	mobileVilidate: function(tel) {
		var mobile = /^1[2|3|4|5|6|7|8|9]\d{9}$/,
			phone = /^0\d{2,3}-?\d{7,8}$/;
		var regResult = (mobile.test(tel) || phone.test(tel));
		return regResult;
	},
	//付款百分比
	payPercentage: function(num) {
		var reg = /^[0-9]\d{0,1}(\.\d+)?$/;
		var regResult = reg.test(num);
		return true;
	},
	//正实数
	positiveRealNumberReg: function(num) {
		var reg = /^[0-9]\d*(\.\d+)?$/;
		var regResult = reg.test(num);
		return regResult;
	},
	//数字
	numReg: function(num) {
		var reg = /^[0-9]*$/;
		var regResult = reg.test(num);
		return regResult;
	},
	//身份证号码验证	
	idCardReg: function(text) {
		var reg = /^\d{6,}$/;
		var regResult = reg.test(text);
		return regResult;
	}
};
//扩展mui.showLoading  
(function($, window) {
	//显示加载框  
	$.showLoading = function(message, type, icon) {
		if ($.os.plus && type !== 'div') {
			$.plusReady(function() {
				plus.nativeUI.showWaiting(message);
			});
		} else {
			var html = '';
			if (icon) {
				html += '<i class="mui-spinner mui-show-' + icon + '"></i>';
			} else {
				html += '<i class="mui-spinner mui-spinner-white"></i>';
			}
			html += '<p class="text">' + message + '</p>';

			//遮罩层  
			var mask = document.getElementsByClassName("mui-show-loading-mask");
			if (mask.length == 0) {
				mask = document.createElement('div');
				mask.classList.add("mui-show-loading-mask");
				document.body.appendChild(mask);
				mask.addEventListener("touchmove", function(e) {
					e.stopPropagation();
					e.preventDefault();
				});
			} else {
				mask[0].classList.remove("mui-show-loading-mask-hidden");
			}
			//加载框  
			var toast = document.getElementsByClassName("mui-show-loading");
			if (toast.length == 0) {
				toast = document.createElement('div');
				toast.classList.add("mui-show-loading");
				toast.classList.add('loading-visible');
				document.body.appendChild(toast);
				toast.innerHTML = html;
				toast.addEventListener("touchmove", function(e) {
					e.stopPropagation();
					e.preventDefault();
				});
			} else {
				toast[0].innerHTML = html;
				toast[0].classList.add("loading-visible");
			}
		}
	};
	//隐藏加载框  
	$.hideLoading = function(callback) {
		if ($.os.plus) {
			$.plusReady(function() {
				plus.nativeUI.closeWaiting();
			});
		}
		var mask = document.getElementsByClassName("mui-show-loading-mask");
		var toast = document.getElementsByClassName("mui-show-loading");
		if (mask.length > 0) {
			mask[0].classList.add("mui-show-loading-mask-hidden");
		}
		if (toast.length > 0) {
			toast[0].classList.remove("loading-visible");
			callback && callback();
		}
	}
	$.showSuccess = function(message) {
		mui.showLoading(message, null, 'success');
		setTimeout(function() {
			mui.hideLoading();
		}, 2000);
	}
	$.showError = function(message) {
		mui.showLoading(message, null, 'error');
		setTimeout(function() {
			mui.hideLoading();
		}, 2000);
	}
	$.showWarning = function(message) {
		mui.showLoading(message, null, 'warning');
		setTimeout(function() {
			mui.hideLoading();
		}, 2000);
	}
	$.showToast = function(msg) {
		mui.toast(msg, {
			duration: 'long',
			type: 'div'
		});
	}
	$.showToast = function(msg, callback) {
		mui.toast(msg, {
			duration: 'long',
			type: 'div'
		});
		if (callback) {
			setTimeout(function() {
				callback();
			}, 1000);
		}
	}
})(mui, window);
/////////////////////
//如果你的浏览器尚不支持这个方法，需要补上   --查找二维码的功能需要
if (typeof Array.prototype.filter != "function") {
	Array.prototype.filter = function(fn, context) {
		var arr = [];
		if (typeof fn === "function") {
			for (var k = 0, length = this.length; k < length; k++) {
				fn.call(context, this[k], k, this) && arr.push(this[k]);
			}
		}
		return arr;
	};
}
///////////////////////////////////////////
Date.prototype.format = function(fmt) {
	var o = {
		"M+": this.getMonth() + 1, //月份 
		"d+": this.getDate(), //日 
		"h+": this.getHours(), //小时 
		"m+": this.getMinutes(), //分 
		"s+": this.getSeconds(), //秒 
		"q+": Math.floor((this.getMonth() + 3) / 3), //季度 
		"S": this.getMilliseconds() //毫秒 
	};
	if (/(y+)/.test(fmt)) {
		fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
	}
	for (var k in o) {
		if (new RegExp("(" + k + ")").test(fmt)) {
			fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k])
				.length)));
		}
	}
	return fmt;
}
//////////////////////////////////////////////////
String.prototype.format = String.prototype.f = function() {
	var s = this,
		i = arguments.length;

	while (i--) {
		s = s.replace(new RegExp('\\{' + i + '\\}', 'gm'), arguments[i]);
	}
	return s;
};
/////////数组差集
$.arrayIntersect = function(a, b)  
{
	return $.merge($.grep(a, function(i)
		{
			return $.inArray(i, b) == -1;
		}) , $.grep(b, function(i)
		{
			return $.inArray(i, a) == -1;
		})
	);
};