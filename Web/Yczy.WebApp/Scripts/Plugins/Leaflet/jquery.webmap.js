(function ($) {

    function create(target, opts) {
        var state = $.data(target, 'webmap');
        var nameVal = '';
        if (opts.name) {
            nameVal = 'name="' + opts.name + '"';
            $(target).attr('textboxName', opts.name);
        }
        var textbox = $('<div style="display:none;"><input type="hidden" ' + nameVal + ' class="textbox-value" value="' + opts.originalValue + '" /></div>');
        $(target).after(textbox);
        state.textbox = textbox;

        //声明地图
        opts.webmap = new L.Map(target, {
            center: GeoDe.getCenter(),
            zoom: 13,
            layers: [GeoDe.getDefaultLayer()],
            attributionControl: true
        });

        //禁止鼠标滚轮缩放
        opts.webmap.scrollWheelZoom.disable();
        //禁止双击缩放
        opts.webmap.doubleClickZoom.disable();

        //绘制层组
        opts.drawnItems = L.featureGroup().addTo(opts.webmap);

        //设置图层信息
        L.control.layers(
            GeoDe.getAllLayers(),
            {
                '绘制层': opts.drawnItems
            },
            {
                position: 'topleft',
                collapsed: false
            }
        ).addTo(opts.webmap);
        opts.webmap.attributionControl.setPrefix('');
    }

    function draw(opts, wkt) {
        $.each(opts.drawnItems.getLayers(), function (i, n) {
            opts.drawnItems.removeLayer(n);
        });
        if (!wkt) {
            return;
        }
        wkt = convertToGCJ02(wkt);
        var newLayer = new Wkt.Wkt().read(wkt).toObject({ color: '#0892fb' }).addTo(opts.webmap);
        opts.drawnItems.addLayer(newLayer);
        if (newLayer.getBounds) {
            opts.webmap.fitBounds(newLayer.getBounds());
        } else if (newLayer.getLatLng) {
            opts.webmap.panTo(newLayer.getLatLng());
        }
    }

    function convertCoordinate(wkt) {
        var reg = /((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)\s((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)/g;
        wkt = wkt.replace(reg, function (val) {
            var list = val.split(' ');
            var x = parseFloat(list[0]);
            var y = parseFloat(list[1]);
            var result = coordtransform.gcj02towgs84(x, y);
            var ret = result[0] + ' ' + result[1];
            return ret;
        });
        return wkt;
    }

    function convertToGCJ02(wkt) {
        var reg = /((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)\s((([1-9][0-9]*)|0)([\.][0-9]{1,14})?)/g;
        wkt = wkt.replace(reg, function (val) {
            var list = val.split(' ');
            var x = parseFloat(list[0]);
            var y = parseFloat(list[1]);
            var result = coordtransform.wgs84togcj02(x, y);
            var ret = result[0] + ' ' + result[1];
            return ret;
        });
        return wkt;
    }

    $.fn.webmap = function (options, param) {
        if (typeof options == "string") {
            var method = $.fn.webmap.methods[options];
            if (method) {
                return method(this, param);
            } else {
                return this.panel(options, param);
            }
        }
        options = options || {};
        return this.each(function () {
            var state = $.data(this, 'webmap');
            if (state) {
                $.extend(state.options, options);
                if (options.value != undefined) {
                    state.options.originalValue = options.value;
                }
            } else {
                state = $.data(this, 'webmap', {
                    options: $.extend({}, $.fn.webmap.defaults, $.fn.webmap.parseOptions(this), options),
                    data: []
                });
                state.options.originalValue = state.options.value;
            }

            //重置大小事件
            var fn = state.options.onResize;
            state.options.onResize = function (width, height) {
                fn.call(this, width, height);
                var state = $.data(this, 'webmap');
                var opts = state.options;
                if (opts.webmap) {
                    opts.webmap.invalidateSize(true);
                }
            };


            $(this).panel(state.options);

            try {
                create(this, state.options);
            } catch (ex) {
                debugger
            }
            var value = state.options.value;
            state.options.value = '';
            $(this).webmap('initValue', value);
        });
    };

    $.fn.webmap.methods = {
        options: function (jq) {
            var opts = jq.panel("options");
            var _31 = $.data(jq[0], "webmap").options;
            return $.extend(_31, { closed: opts.closed, collapsed: opts.collapsed, minimized: opts.minimized, maximized: opts.maximized });
        }, webmap: function (jq) {
            return $.data(jq[0], "webmap").options.webmap;
        }, initValue: function (jq, value) {
            return jq.each(function () {
                var state = $.data(this, 'webmap');
                state.textbox.find('.textbox-value').val(value);
                draw(state.options, value);
            });
        },
        setValue: function (jq, value) {
            return jq.each(function () {
                var state = $.data(this, 'webmap');
                var opts = state.options;
                var oldValue = state.textbox.find('.textbox-value').val();
                $(this).webmap('initValue', value);
                if (oldValue != value) {
                    opts.onChange.call(this, value, oldValue);
                    $(this).closest('form').trigger('_change', [this]);
                }
            });
        },
        clear: function (jq) {
            return jq.each(function () {
                $(this).webmap('setValue', '');
            });
        },
        getValue: function (jq) {
            return jq.data('webmap').textbox.find('.textbox-value').val();
        },
        reset: function (jq) {
            return jq.each(function () {
                var opts = $(this).webmap('options');
                $(this).webmap('setValue', opts.originalValue);
            });
        }
    };

    $.fn.webmap.parseOptions = function (target) {
        return $.extend(
            {},
            $.fn.panel.parseOptions(target),
            $.parser.parseOptions(target, [{ draggable: "boolean", resizable: "boolean", shadow: "boolean", modal: "boolean", inline: "boolean" }])
        );
    };
    $.fn.webmap.defaults = $.extend(
        {},
        $.fn.panel.defaults,
        {
            draggable: true, resizable: true, shadow: true, modal: false, border: true, inline: false,
            title: "", collapsible: false, minimizable: false, maximizable: false, closable: false, closed: false, fixed: false, constrain: false,
            onChange: function (newValue, oldValue) { }
        }
    );

    if ($.parser) {
        $.parser.plugins.push('webmap');
    }
    if ($.fn.form) {
        $.fn.form.defaults.fieldTypes.push('webmap');
    }
})(jQuery);