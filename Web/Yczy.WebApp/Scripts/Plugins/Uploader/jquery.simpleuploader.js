(function ($) {
    function createBox(target) {
        var state = $.data(target, "simpleuploader");
        var opts = state.options;
        $(target).addClass("simpleuploader-f").textbox(opts);
        var button = $('<div>' + (opts.text.length == 0 ? '&nbsp;' : opts.text) + '</div>').insertBefore($(target));
        $(target).next().hide();

        var simpleuploader = WebUploader.create({
            target: target,
            auto: true,
            server: opts.url,
            pick: {
                id: button,
                multiple: opts.multiple
            },
            accept: {
                title: opts.title,
                extensions: opts.extensions,
                mimeTypes: opts.mimeTypes
            },
            thumb: { type: '', crop: false, allowMagnify: false },
            disableGlobalDnd: true,
            chunked: false,
            compress: false,
            threads: 1,
            fileSingleSizeLimit: opts.fileSingleSizeLimit,
            duplicate: opts.duplicate,
            formData: opts.formData
        });

        simpleuploader.on('error', error);
        simpleuploader.on('beforeFileQueued', opts.onBeforeUpload);
        simpleuploader.on('fileQueued', fileQueued);
        simpleuploader.on('uploadProgress', uploadProgress);
        simpleuploader.on('uploadSuccess', uploadSuccess);
        simpleuploader.on('uploadError', uploadError);
        simpleuploader.on('uploadComplete', uploadComplete);

        opts.simpleuploader = simpleuploader;
    }

    function error(type) {
        if (type == 'F_EXCEED_SIZE') {
            var limitSize = this.options.fileSingleSizeLimit / 1024 / 1024;
            $.messager.alert('警告', $.format('上传的文件大小超过{0}M！', limitSize), 'warning');
        } else if (type == 'Q_EXCEED_NUM_LIMIT') {
            $.messager.alert('警告', '添加上传的文件数量超出限制！', 'warning');
        } else if (type == 'Q_EXCEED_SIZE_LIMIT ') {
            $.messager.alert('警告', '添加上传的文件总大小超出限制！', 'warning');
        } else if (type == 'Q_TYPE_DENIED') {
            $.messager.alert('警告', '上传文件类型不正确！', 'warning');
        } else {
            $.messager.alert('警告', '上传文件错误代码：' + type, 'warning');
        }
    }

    function fileQueued(file) {
    }

    function uploadProgress(file, percentage) {
        var target = this.options.target;
        var state = $.data(target, "simpleuploader");
        var opts = state.options;

        var val = (percentage * 100).toString();
        if (val.indexOf('.') > 0) {
            val = val.substring(0, val.indexOf('.')) + '%';
        } else {
            val += '%';
        }
        if (!opts.progress) {
            opts.progress = $.messager.progress({ interval: 0, text: '正在上传文件...' + val });

        }
        var p = opts.progress;
        p.find('.progressbar-text').html('正在上传文件...' + val);
        p.find('.progressbar-value').css('width', val);
    }

    function uploadSuccess(file, response) {
        var target = this.options.target;
        var state = $.data(target, "simpleuploader");
        var opts = state.options;
        if (response.Success) {
            processSuccess(target, response.Result);
            opts.onUploadSuccess.call(target, file, response);
        }
    }

    function loadList(target, data, isClear) {
        var opts = $(target).simpleuploader('options');
        var tpl = [];
        tpl.push('<div class="multimedia-item">');
        tpl.push('<div class="multimedia-item-info"><div class="multimedia-item-wrapper"><img src="../{0}" alt="{1}" class="multimedia-item-image" /><div class="multimedia-item-background"></div></div></div>');
        tpl.push('<div class="multimedia-item-actions"><a href="javascript:void(0);" key="{4}" url="../{2}" filename="{1}" filetype="{3}" class="multimedia-item-btn multimedia-item-view">查看</a>');
        if (opts.editable) {
            tpl.push('<a href="javascript:void(0);" key="{4}" class="multimedia-item-btn multimedia-item-delete">删除</a>');
        }
        tpl.push('</div>');
        tpl.push('</div>');
        var tplVla = tpl.join('');

        var newList = [];
        var container = $(target).parent().prev('.multimedia-list');
        if (isClear) {
            container.empty();
        }
        $.each(data, function (i, model) {
            if (model.hasOwnProperty('isDeleted') && model.isDeleted) {
                return true;
            }
            var id = model.Id;
            var thumbnailUrl = model.ThumbnailUrl;
            var url = model.Url;
            var fileName = model.FileName;
            var fileType = model.FileType;

            newList.push({ Id: id, SerialNumber: i + 1 });
            var html = $.format(tplVla, thumbnailUrl, fileName, url, fileType, id);
            var newItem = $(html);
            container.append(newItem);
            newItem.find('.multimedia-item-image').on('error', function () {
                $(this).attr('src', '../Styles/Common/Images/notfound.png');
            });
            newItem.find('.multimedia-item-view').click(function () {
                var list = $(this).parents('.multimedia-list').find('.multimedia-item-view');
                var data = [];
                list.each(function (i) {
                    var filename = $(this).attr('filename');
                    var fileType = $(this).attr('filetype');
                    var downloadurl = $(this).attr('url');
                    if (fileType == '.mp3' || fileType == '.mp4') {
                        var url = $.format('PlayVideo.html?fileType={0}&url={1}', fileType, encodeURIComponent(downloadurl));
                        data.push({
                            src: url,
                            type: 'iframe',
                            opts: {
                                caption: filename
                            }
                        });
                    } else if (fileType == '.jpg' || fileType == '.png') {
                        data.push({
                            src: downloadurl,
                            opts: {
                                caption: filename
                            }
                        });
                    }
                });
                if ($.isFunction($.openMultimedia)) {
                    var currentIndex = list.index($(this));
                    $.openMultimedia(data, currentIndex);
                }
            });
            newItem.find('.multimedia-item-delete').click(function () {
                var id = $(this).attr('key');
                $(this).parent().parent().remove();
                removeAttachment(target, id);
            });
        });
        $(target).data("Updated", newList);
        $(target).data("All", data);
    }

    //上传附件成功
    function processSuccess(target, model) {
        var opts = $(target).simpleuploader('options');
        var tpl = [];
        tpl.push('<div class="multimedia-item">');
        tpl.push('<div class="multimedia-item-info"><div class="multimedia-item-wrapper"><img src="../{0}" alt="{1}" class="multimedia-item-image" /><div class="multimedia-item-background"></div></div></div>');
        tpl.push('<div class="multimedia-item-actions"><a href="javascript:void(0);" key="{4}" url="../{2}" filename="{1}" filetype="{3}" class="multimedia-item-btn multimedia-item-view">查看</a>');
        if (opts.editable) {
            tpl.push('<a href="javascript:void(0);" key="{4}" class="multimedia-item-btn multimedia-item-delete">删除</a>');
        }
        tpl.push('</div>');
        tpl.push('</div>');


        var id = model.Id;
        var thumbnailUrl = model.ThumbnailUrl;
        var url = model.Url;
        var fileName = model.FileName;
        var fileType = model.FileType;
        var fileSizeVal = model.FileSizeVal;

        var container = $(target).parent().prev('.multimedia-list');
        var html = $.format(tpl.join(''), thumbnailUrl, fileName, url, fileType, id);
        var newItem = $(html);
        container.append(newItem);
        newItem.find('.multimedia-item-view').click(function () {
            var list = $(this).parents('.multimedia-list').find('.multimedia-item-view');
            var data = [];
            list.each(function (i) {
                var filename = $(this).attr('filename');
                var fileType = $(this).attr('filetype');
                var downloadurl = $(this).attr('url');
                if (fileType == '.mp3' || fileType == '.mp4') {
                    var url = $.format('PlayVideo.html?fileType={0}&url={1}', fileType, encodeURIComponent(downloadurl));
                    data.push({
                        src: url,
                        type: 'iframe',
                        opts: {
                            caption: filename
                        }
                    });
                } else if (fileType == '.jpg' || fileType == '.png') {
                    data.push({
                        src: downloadurl,
                        opts: {
                            caption: filename
                        }
                    });
                }
            });
            if ($.isFunction($.openMultimedia)) {
                var currentIndex = list.index($(this));
                $.openMultimedia(data, currentIndex);
            }
        });
        newItem.find('.multimedia-item-delete').click(function () {
            var id = $(this).attr('key');
            $(this).parent().parent().remove();
            removeAttachment(target, id);
        });
        addAttachment(target, { Id: id, SerialNumber: container.children().length });

        setAttachment(target, true, {
            Id: id,
            FileName: fileName,
            FileType: fileType,
            ThumbnailUrl: thumbnailUrl,
            Url: url,
            FileSizeVal: fileSizeVal,
            SerialNumber: container.children().length
        });
    }

    //上传附件
    function addAttachment(selector, newData) {
        var data = $(selector).data("Updated") || [];
        data.push(newData);
        $(selector).data("Updated", data)
    }
    //删除附件
    function removeAttachment(selector, id) {
        var data = $(selector).data("Removed") || [];
        data.push(id);
        $(selector).data("Removed", data);
        updateAttachment(selector);
        setAttachment(selector, false, id);
    }
    //所有附件信息
    function setAttachment(selector, isAdd, data) {
        var allData = $(selector).data("All") || [];
        if (isAdd) {
            //上传多媒体，更新数据状态
            data.ChangingState = 2;
            allData.push(data);
        } else {
            var serialNumber = 1;
            $.each(allData, function (i, n) {
                if (n.Id == data) {
                    allData[i].ChangingState = 3;
                    return true;
                }
                allData[i].SerialNumber = serialNumber;
                serialNumber++;
            });
        }
        $(selector).data("All", allData);
    }
    //更新附件
    function updateAttachment(selector) {
        var data = [];
        $(selector).parents('.multimedia-wrapper').find('.multimedia-item-view').each(function (i) {
            var id = $(this).attr('key');
            data.push({ Id: id, SerialNumber: i + 1 });
        });
        $(selector).data("Updated", data);
    }

    function uploadError(file, response) {
        $.messager.alert('错误', '上传文件失败：' + response, 'error');
    }

    function uploadComplete(file) {
        var target = this.options.target;
        var state = $.data(target, "simpleuploader");
        var opts = state.options;
        $.messager.progress('close');
        opts.progress = null;
    }

    $.fn.simpleuploader = function (options, param) {
        if (typeof options == 'string') {
            var method = $.fn.simpleuploader.methods[options];
            if (method) {
                return method(this, param);
            } else {
                return this.textbox(options, param);
            }
        }

        options = options || {};
        return this.each(function () {
            var state = $.data(this, 'simpleuploader');
            if (state) {
                $.extend(state.options, options);
            } else {
                $.data(this, 'simpleuploader', {
                    options: $.extend({}, $.fn.simpleuploader.defaults, $.fn.simpleuploader.parseOptions(this), options)
                });
            }
            createBox(this);
        });
    };

    $.fn.simpleuploader.parseOptions = function (target) {
        return $.extend({}, $.fn.textbox.parseOptions(target),
            $.parser.parseOptions(target, ['url', 'swf', 'title ', 'extensions', 'mimeTypes', 'text', { fileSingleSizeLimit: 'number', duplicate: 'boolean', multiple: 'boolean' }]));
    };

    $.fn.simpleuploader.methods = $.extend({}, $.fn.textbox.methods, {
        options: function (jq) {
            var opts = jq.data("textbox") ? jq.textbox("options") : {};
            return $.extend(
                $.data(jq[0], "simpleuploader").options,
                { width: opts.width, originalValue: opts.originalValue, disabled: opts.disabled, readonly: opts.readonly }
            );
        }, refresh: function (jq) {
            return jq.each(function () {
                $(this).simpleuploader("options").simpleuploader.refresh();
            });
        }, getUpdatedList: function (jq) {
            return $(jq[0]).data('Updated') || [];
        }, getRemovedList: function (jq) {
            return $(jq[0]).data('Removed') || [];
        }, getAllList: function (jq) {
            return $(jq[0]).data('All') || [];
        }, loadList: function (jq, data) {
            return jq.each(function () {
                loadList(this, data, true);
            });
        }, appendList: function (jq, data) {
            return jq.each(function () {
                var target = this;
                $.each(data, function (i, n) {
                    processSuccess(target, n);
                });
            });
        }
    })

    $.fn.simpleuploader.defaults = $.extend({}, $.fn.textbox.defaults, {
        formData: {},
        url: '',
        multiple: true,
        title: '常见文件',
        text: '上 传',
        extensions: 'jpg,png,gif,pdf,txt',
        mimeTypes: 'image/jpeg,image/png,image/gif,application/pdf,text/plain',
        fileSingleSizeLimit: 100 * 1024 * 1024,
        duplicate: true,
        editable: true,
        onBeforeUpload: function (file) { return true; },
        onUploadSuccess: function (file, data) { }
    });

    if ($.parser) {
        $.parser.plugins.push('simpleuploader');
    }
})(jQuery);