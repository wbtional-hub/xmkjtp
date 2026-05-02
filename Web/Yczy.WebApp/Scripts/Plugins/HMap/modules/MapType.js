(function (root, maptype) {
    if (typeof HMap.Module === 'object') {
        HMap.Module.MapType = maptype();
    }
})(this, function () {
    var render = function (obj) {
        //className 样式类将应用于控件最外层
        //elem 自定义容器ID
        //layers 需要加载的底图,"vec,img,ter,dark", 默认加载三种底图
        //vec/img/ter/dark 自定义图层组参数：{group..., vec:{layer...,source:{}},cva:{layer...,source:{}}}
        var params = {
            mode: "image",//显示方式：image图片加文字，logo图标加文字，text文字
            orientation: "hor",//排布方式：hor水平,ver竖直,toggle时无效
            interact: "expand",//交互方式：expand移入展开，toggle点击切换，false无交互默认展开
            type: { vec: "地图", img: "卫星", ter: "地形", dark: "深色" },//底图类型
            position: "rt",// 控件位置，值为lt、rt、lb、rb对应地图容器四角，未自定义容器时有效
        };
        _hb.extend(params, obj);
        var that = this,
            boxID = params.elem || "mapType-box-" + that.elem,
            className = params.className || "";

        var mapTypeCard = getMapTypeCard();
        var maptypeHtml = document.createElement('div');
        maptypeHtml.className = `mapType ${className}`;
        maptypeHtml.innerHTML = mapTypeCard.join("");
        if (params.elem) {
            document.getElementById(params.elem).appendChild(maptypeHtml);
        }
        else {
            var mapTypeBox = document.createElement('div');
            mapTypeBox.id = boxID;
            mapTypeBox.className = params.position;
            mapTypeBox.appendChild(maptypeHtml);
            document.getElementById(that.elem).parentNode.appendChild(mapTypeBox);
        }
        if (params.interact != "toggle") {
            var num = mapTypeCard.length;
            var numClass = num == 2 ? "two" : num == 3 ? "three" : num == 4 ? "four" : "";
            var cl = document.getElementById(boxID).classList;
            if (!cl.contains(params.orientation)) cl.add(params.orientation);
            if (!cl.contains(numClass)) cl.add(numClass);
        }
        registerInteract();

        //构造并获取地图类型数组
        function getMapTypeCard() {
            var cardHtml = [], idx = 0;
            for (var key in params.type) {
                idx++;
                if (!params.layers || params.layers.indexOf(key) > -1) {
                    var typeclass = `mapTypeCard card${idx} ${key}`;
                    if (that.baseLayer.hasOwnProperty(key)) {
                        typeclass += " active";
                    }
                    var roadHtml = `<div class="roadnet"><input type="checkbox" checked class="switch"/><label>路网</label></div>`
                    var roadBox = key == "img" ? roadHtml : "";
                    var item = `<div class="${typeclass}" data-type="${key}">${roadBox}<span>${params.type[key]}</span></div>`;
                    cardHtml.push(item);
                }
            }
            return cardHtml;
        }
        //注册交互事件
        function registerInteract() {
            var tag = document.getElementById(boxID);
            if (params.interact) {
                switch (params.interact) {
                    case "expand": {
                        var maptype = tag.getElementsByClassName('mapType')[0];
                        maptype.addEventListener("mouseenter", () => {
                            if (!tag.classList.contains('expand'))
                                tag.classList.add('expand');
                        });
                        maptype.addEventListener("mouseleave", () => {
                            tag.classList.remove('expand');
                        });
                        mapTypeExpandClick();
                    } break;
                    case "toggle": {
                        if (!tag.classList.contains('toggle'))
                            tag.classList.add('toggle');
                        mapTypeToggleClick();
                    } break
                }
            } else {
                if (!tag.classList.contains('expand'))
                    tag.classList.add('expand');
                mapTypeExpandClick();
            }
            switchRoadNet();
        }
        //展开模式点击事件
        function mapTypeExpandClick() {
            var box = document.getElementById(boxID),
                tags = box.getElementsByClassName('mapTypeCard');
            Array.from(tags).forEach((tag) => {
                tag.addEventListener('click', (e) => {
                    if (box.classList.contains('expand')) {
                        box.getElementsByClassName('mapTypeCard active')[0].classList.remove('active');
                        tag.classList.add('active');
                        var type = tag.dataset.type;
                        showBaseLayer(type);
                    }
                    e.stopPropagation();
                });
            });
        }
        //循环切换模式点击事件
        function mapTypeToggleClick() {
            var tags = document.getElementById(boxID).getElementsByClassName('mapTypeCard');
            Array.from(tags).forEach((tag, idx) => {
                tag.addEventListener('click', (e) => {
                    tag.classList.remove("active");
                    var showTag = idx + 2 > tags.length ? tags[0] : tags[idx + 1];
                    showTag.classList.add("active");
                    var type = showTag.dataset.type;
                    showBaseLayer(type);
                    e.stopPropagation();
                });
            });
        }
        //路网开关
        function switchRoadNet() {
            var card = document.getElementById(boxID).getElementsByClassName('mapTypeCard img')[0],
                road = card.getElementsByClassName('roadnet')[0],
                check = road.getElementsByClassName('switch')[0];
            card.addEventListener('mouseenter', () => {
                road.style.display = 'block';
            });
            card.addEventListener('mouseleave', () => {
                road.style.display = 'none';
            });
            check.addEventListener('click', (e) => {
                var flag = e.target.checked;
                if (that.baseLayer.img) {
                    var ls = that.baseLayer.img.getLayers();
                    ls.item(1).setVisible(flag);
                } else {
                    params.img = { cia: { visible: false } };
                }
                if (params.interact == "toggle")
                    e.stopPropagation();
            });
        }
        //切换至对应底图
        function showBaseLayer(type) {
            if (!that.baseLayer.hasOwnProperty(type)) {
                for (var key in that.baseLayer) {
                    that.baseLayer[key].setVisible(false);
                }
                that.addBaseLayer(type, params[type]);
            }
            else {
                for (var key in that.baseLayer) {
                    if (key == type) {
                        that.baseLayer[key].setVisible(true);
                    } else {
                        that.baseLayer[key].setVisible(false);
                    }
                }
            }
        }
    };

    return { render: render };
});