$.pageLoad(function () {
    FlowTwo.init();
});

var FlowTwo = {
    oldData: {},
    stationId: null,
    stationName: null,
    structureTypeId: null,
    structureNo: null,
    allStation: [{ text: '前埔水质净化厂', value: '350201' }
        , { text: '杏林水质净化厂', value: '350204' }
        , { text: '海沧水质净化厂', value: '350205' }
        , { text: '同安水质净化厂', value: '350206' }
        , { text: '翔安水质净化厂', value: '350207' }
        , { text: '新圩水质净化厂', value: '350208' }
        , { text: '澳头水质净化厂', value: '350209' }
        , { text: '筼筜水质净化厂', value: '350202' }
        , { text: '集美水质净化厂', value: '350203' }
        , { text: '泉州城东水质净化厂', value: '350501' }
        , { text: '泉州东海水质净化厂', value: '350502' }
        , { text: '武夷山马厂洲水质净化厂', value: '350701' }
        , { text: '武夷山江源水质净化厂', value: '350702' }
        , { text: '建瓯水质净化厂', value: '350704' }
        , { text: '平顶山第一污水处理厂', value: '410401' }
        , { text: '平顶山第二污水处理厂', value: '410402' }
        , { text: '平顶山第三污水处理厂', value: '410403' }
        , { text: '新乡骆驼湾', value: '410701' }
        , { text: '乐亭污水厂', value: '130201' }
    ],
    config: [
        {
            stationId: '350201', stationName: '前埔水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350201/jsbf.png', name: '进水泵房', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350201/jsbf2.png', name: '三期粗格栅', structureTypeId: '01', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350201/xgs01.png', name: '一二期细格栅', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350201/ccc.png', name: '一二期初沉池', structureTypeId: '73', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350201/ycl01.png', name: '三期东侧细格栅', structureTypeId: '52', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350201/ycl02.png', name: '三期西侧细格栅', structureTypeId: '52', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350201/ycl03.png', name: '气体检测仪表布置图', structureTypeId: '52', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350201/yhg01.png', name: '氧化沟A池', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/yhg02.png', name: '氧化沟B池', structureTypeId: '66', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350201/yhg03.png', name: '氧化沟C池', structureTypeId: '66', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350201/yhg04.png', name: '氧化沟D池', structureTypeId: '66', structureNo: '00004' },
                { processSection: 'shcld', processSectionImage: '350201/swfyc.png', name: '一二期生物反应池', structureTypeId: '53', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/dcshc.png', name: '三期东侧生化池', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/xcshc.png', name: '三期西侧生化池', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350201/yqecc03.png', name: '一期二沉池', structureTypeId: '54', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350201/eqecc04.png', name: '二期二沉池', structureTypeId: '54', structureNo: '00004' },
                { processSection: 'shcld', processSectionImage: '350201/dcecc01.png', name: '三期东侧二沉池', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/xcecc02.png', name: '三期西侧二沉池', structureTypeId: '54', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350201/gxcdc02.png', name: '一二期高效沉淀池', structureTypeId: '55', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350201/gxcdc01.png', name: '三期高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350201/gfjf03.png', name: '一二期鼓风机房', structureTypeId: '18', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '350201/gfjf01.png', name: '三期东侧鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350201/gfjf02.png', name: '三期西侧鼓风机房', structureTypeId: '18', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350201/jyj12.png', name: '一二期加药系统', structureTypeId: '21', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350201/jyj03.png', name: '三期加药系统', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350201/fxhlc03.png', name: '一二期滤池', structureTypeId: '56', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '350201/fxhlc01.png', name: '三期东侧滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350201/fxhlc02.png', name: '三期西侧滤池', structureTypeId: '56', structureNo: '00002' },
                { processSection: 'csd', processSectionImage: '350201/xdc.png', name: '消毒池', structureTypeId: '11', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/cnc12.png', name: '污泥处理', structureTypeId: '16', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350201/bkj.png', name: '板框机', structureTypeId: '74', structureNo: '00001' }
            ]
        }, {
            stationId: '350202', stationName: '筼筜水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350202/xhbz.png', name: '厦禾泵站', structureTypeId: '39', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350202/hsj.png', name: '汇水井', structureTypeId: '03', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350202/plcdc.png', name: '平流沉淀池', structureTypeId: '06', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350202/xgs.png', name: '平流池格栅间', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350202/xgs02.png', name: '二期细格栅', structureTypeId: '71', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350202/xgs03.png', name: '三期细格栅', structureTypeId: '71', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350202/tsbz01.png', name: '二期提升泵站', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/tsbz02.png', name: '三期提升泵', structureTypeId: '59', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350202/hhc.png', name: '二期混合池', structureTypeId: '81', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/tsjf01.png', name: '脱水机房(均质池)', structureTypeId: '61', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/tsjf02.png', name: '脱水机房(新离心机)', structureTypeId: '61', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350202/tsjf03.png', name: '脱水机房(输送系统)', structureTypeId: '61', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350202/tsjf04.png', name: '脱水机房(旧离心机)', structureTypeId: '61', structureNo: '00004' },
                { processSection: 'shcld', processSectionImage: '350202/ccxt.png', name: '除臭系统', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/cxfs.png', name: '二期冲洗废水', structureTypeId: '19', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/lv01.png', name: '一线滤池', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350202/lv02.png', name: '二线滤池', structureTypeId: '08', structureNo: '00002' },
                //{ processSection: 'shcld', processSectionImage: '350202/cnc12.png', name: '污泥处理', structureTypeId: '16', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/gxcdc01.png', name: '高效沉淀池1', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/gxcdc02.png', name: '高效沉淀池2', structureTypeId: '55', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350202/hls.png', name: '回流水', structureTypeId: '82', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/zshy.png', name: '中水回用', structureTypeId: '65', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/gyq.png', name: '工艺气', structureTypeId: '83', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/qfc01.png', name: '气浮池A', structureTypeId: '76', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350202/qfc02.png', name: '气浮池B', structureTypeId: '76', structureNo: '00002' },
                { processSection: 'csd', processSectionImage: '350202/phbz.png', name: '排海泵站', structureTypeId: '64', structureNo: '00001' },
            ]
        }, {
            stationId: '350203', stationName: '集美水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350203/yqjcbf.png', name: '进水泵房', structureTypeId: '01', structureNo: '00003' },
                { processSection: 'ycld', processSectionImage: '350203/yqjcbf.png', name: '进水泵房(1-3期)', structureTypeId: '01', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350203/sqjcbf.png', name: '进水泵房(4期)', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/shc.png', name: '生化池(4期)', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/ecc.png', name: '二沉池(4期)', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/yhg1.png', name: '1#氧化沟(1-3期)', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/yhg2.png', name: '2#氧化沟(1-3期)', structureTypeId: '66', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350203/gfjf1.png', name: '鼓风机房(1-3期)', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/gfjf2.png', name: '鼓风机房(4期)', structureTypeId: '18', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350203/wnnsc.png', name: '污泥浓缩池(1-3期)', structureTypeId: '60', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350203/zxyb.png', name: '在线仪表', structureTypeId: '34', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/gxcdc.png', name: '高效沉淀池(4期)', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/fxhxt.png', name: '反硝化系统(1-3期)', structureTypeId: '56', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350203/clsnjyxt.png', name: '次氯酸钠加药系统(1-3期)', structureTypeId: '23', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/jyxt.png', name: ' PAC/PAM加药系统(1-3期)', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/ccxt.png', name: '除臭系统(1-3期)', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/chlxt.png', name: '磁混凝系统(1-3期)', structureTypeId: '67', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/zhcj.png', name: '综合车间(4期)', structureTypeId: '72', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/fxhsclc.png', name: '反硝化深床滤池(4期)', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350203/wsbf.png', name: '尾水泵房01', structureTypeId: '11', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350203/wsbf.png', name: '尾水泵房02', structureTypeId: '11', structureNo: '00002' },
            ]
        }, {
            stationId: '350204', stationName: '杏林水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350204/yclq.png', name: '预处理区', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350204/shc.png', name: '生化池', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350204/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350204/chn.png', name: '磁混凝', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350204/jyj.png', name: '磁混凝加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350204/chncdc.png', name: '磁混凝沉淀池', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350204/fxhsclc.png', name: '反硝化深床滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350204/wstsbf.png', name: '尾水提升泵房', structureTypeId: '64', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350204/tscj.png', name: '脱水车间', structureTypeId: '17', structureNo: '00001' },
            ]
        }, {
            stationId: '350205', stationName: '海沧水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350205/jsbf1.png', name: '进水泵房(一期)', structureTypeId: '01', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350205/jsbf2.png', name: '进水泵房(二期)', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350205/bqcsc01.png', name: '曝气沉砂池(一期)', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350205/ecc.png', name: '二沉池', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350205/shcA.png', name: 'A侧生化池', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350205/shcB.png', name: 'B侧生化池', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350205/shc03.png', name: '生化处理池', structureTypeId: '62', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '350205/gxcdc01.png', name: '高效沉淀池1', structureTypeId: '55', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350205/gxcdc.png', name: '高效沉淀池2', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350205/gfjf.png', name: '鼓风机房(二期)', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350205/gfjf02.png', name: '鼓风机房(一期)', structureTypeId: '18', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '350205/gfjf03.png', name: '磁浮风机房(一期)', structureTypeId: '18', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350205/jyj.png', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                //{ processSection: 'csd', processSectionImage: '350205/jvj01.png', name: '加氯间', structureTypeId: '22', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350205/jcxdc01.png', name: '接触消毒池', structureTypeId: '57', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350205/lblc02.png', name: '滤布滤池(一期)', structureTypeId: '08', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350205/lblc.png', name: '滤布滤池(二期)', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350205/jvjcc.png', name: '加氯接触池', structureTypeId: '64', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350205/csbf02.png', name: '旧出水泵房', structureTypeId: '64', structureNo: '00002' },
                { processSection: 'csd', processSectionImage: '350205/csbf03.png', name: '新出水泵房', structureTypeId: '64', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350205/tsjf02.png', name: '脱水机房(一期)', structureTypeId: '61', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350205/tsjf01.png', name: '脱水机房(二期)', structureTypeId: '61', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350205/wnbf01.png', name: '污泥泵房1(一期)', structureTypeId: '63', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350205/wnbf02.png', name: '污泥泵房2(一期)', structureTypeId: '63', structureNo: '00002' },
            ]
        }, {
            stationId: '350206', stationName: '同安水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350206/jsbf1.png', name: '进水泵房1(一二期)', structureTypeId: '01', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350206/jsbf2.png', name: '进水泵房2(四期)', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350206/xgs.png', name: '细格栅(1-3期)', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350206/pkbf.png', name: '排空泵房(四期)', structureTypeId: '68', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/ecc01.png', name: '二沉池(一期)', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/ecc02.png', name: '二沉池(二期)', structureTypeId: '54', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350206/shc1.png', name: '1#生化池(四期)', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/shc2.png', name: '2#生化池(四期)', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350206/yhg01.png', name: '1#氧化沟(一期)', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/yhg02.png', name: '2#氧化沟(一期)', structureTypeId: '66', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350206/yhg03.png', name: '3#氧化沟(二期)', structureTypeId: '66', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350206/yhg04.png', name: '4#氧化沟(二期)', structureTypeId: '66', structureNo: '00004' },
                { processSection: 'shcld', processSectionImage: '350206/pqcsc.png', name: '曝气沉沙(四期)', structureTypeId: '69', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350206/ccc.png', name: '初沉池(四期)', structureTypeId: '69', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350206/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/jyj01.png', name: '综合车间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/ztbf.png', name: '中提泵房', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/ztbf02.png', name: '提升泵房', structureTypeId: '59', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350206/gxcdc.png', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/hncdc.png', name: '混凝磁系统', structureTypeId: '67', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/fxhlc.png', name: '反硝化滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350206/fxhlc2.png', name: '反硝化系统', structureTypeId: '56', structureNo: '00002' },
                { processSection: 'csd', processSectionImage: '350206/csmq.png', name: '出水明渠', structureTypeId: '64', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/tscj01.png', name: '脱水车间', structureTypeId: '61', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350206/wnnsc01.png', name: '污泥浓缩池', structureTypeId: '60', structureNo: '00001' },
            ]
        }, {
            stationId: '350207', stationName: '翔安水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350207/jsbf1.png', name: '进水泵房(1-2期)', structureTypeId: '01', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350207/jsbf2.png', name: '进水泵房(4期)', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350207/csc01.png', name: '细格栅及沉砂池(1-3期)', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350207/ecc02.png', name: '二沉池(二期)', structureTypeId: '54', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350207/ecc01.png', name: '二沉池(四期)', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350207/shc02.png', name: '生化池(一期)', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350207/shc03.png', name: 'AAO生化池', structureTypeId: '62', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '350207/shc.png', name: '生化池(四期)', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350207/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350207/wnnsc02.png', name: '污泥浓缩池(1-3期)', structureTypeId: '60', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350207/wnnsc01.png', name: '污泥浓缩池(四期)', structureTypeId: '60', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350207/gxcdc01.png', name: '高效沉淀池(四期)', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350207/chlxt.png', name: '磁混凝系统(1-3期)', structureTypeId: '67', structureNo: '00001' },
                //{ processSection: 'sdcld', processSectionImage: '350207/jyj02.png', name: '加药间(1-3期)', structureTypeId: '21', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '350207/gxjyxt01.png', name: '高效加药系统(四期)', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350207/fxhlc.png', name: '反硝化滤池(四期)', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350207/xdc.png', name: '消毒池(四期)', structureTypeId: '57', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350207/xdc.png', name: '消毒池(四期)', structureTypeId: '11', structureNo: '00001' },
            ]
        }, {
            stationId: '350208', stationName: '新圩水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350208/csc.png', name: '沉砂池', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350208/yhg2.png', name: '氧化沟2', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350208/gxcdc.png', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350208/fxhlc.png', name: '反硝化滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350208/wnbf.png', name: '污泥泵房', structureTypeId: '63', structureNo: '00001' },
            ]
        }, {
            stationId: '350209', stationName: '澳头水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350209/cgs.png', name: '粗格栅', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350209/xgs.png', name: '细格栅', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350209/ecc.png', name: '二沉池', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350209/shc1.png', name: '生化池1', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350209/shc2.png', name: '生化池2', structureTypeId: '62', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '350209/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350209/gxcdc.png', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350209/jyj.png', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350209/lblc.png', name: '滤池', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350209/xdc.png', name: '消毒池', structureTypeId: '57', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350209/csbf.png', name: '出水泵房', structureTypeId: '64', structureNo: '00001' },
            ]
        }, {
            stationId: '350501', stationName: '城东水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350501/1.jpg', name: '主画面', structureTypeId: '83', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350501/2.jpg', name: '工艺流程图', structureTypeId: '83', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350501/8.jpg', name: 'CAST主画面', structureTypeId: '83', structureNo: '00003' },
                { processSection: 'ycld', processSectionImage: '350501/11.jpg', name: '细格栅', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350501/9.jpg', name: '生化池1', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350501/10.jpg', name: '生化池2', structureTypeId: '62', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350501/5.jpg', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350501/13.jpg', name: '除臭画面', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350501/4.jpg', name: '中间提升泵房', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350501/6.jpg', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350501/7.jpg', name: '反硝化滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350501/3.jpg', name: '综合泵房', structureTypeId: '72', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350501/12.jpg', name: '尾水泵房', structureTypeId: '58', structureNo: '00001' },
            ]
        }, {
            stationId: '350502', stationName: '东海水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350502/1.jpg', name: '主画面', structureTypeId: '83', structureNo: '00003' },
                { processSection: 'ycld', processSectionImage: '350502/2.jpg', name: '工艺流程图', structureTypeId: '83', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350502/9.jpg', name: 'MID主画面', structureTypeId: '83', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350502/11.jpg', name: '粗格栅', structureTypeId: '71', structureNo: '00002' },
                { processSection: 'ycld', processSectionImage: '350502/12.jpg', name: '细格栅', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/13.jpg', name: '氧化沟', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/5.jpg', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/15.jpg', name: '二沉池', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/4.jpg', name: '中间提升泵房', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/14.jpg', name: '污泥泵井', structureTypeId: '63', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/18.jpg', name: '污泥浓缩池', structureTypeId: '60', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/19.jpg', name: '脱水机房', structureTypeId: '61', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350502/20.jpg', name: '除臭单元', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350502/6.jpg', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350502/7.jpg', name: '反硝化滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350502/3.jpg', name: '综合泵房', structureTypeId: '72', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350502/8.jpg', name: '尾水泵房', structureTypeId: '58', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350502/16.jpg', name: '接触消毒池', structureTypeId: '57', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350502/17.jpg', name: '巴氏计量槽', structureTypeId: '27', structureNo: '00001' },
            ]
        }, {
            stationId: '350701', stationName: '武夷山马厂洲水质净化厂', structureList: [
                { processSection: 'csd', processSectionImage: '350701/csbf.png', name: '出水泵房', structureTypeId: '64', structureNo: '00001' },
            ]
        }, {
            stationId: '350702', stationName: '武夷山江源水质净化厂', structureList: [
                { processSection: 'csd', processSectionImage: '350702/csbf.png', name: '出水泵房', structureTypeId: '64', structureNo: '00001' },
            ]
        }, {
            stationId: '350704', stationName: '建瓯水质净化厂', structureList: [
                { processSection: 'ycld', processSectionImage: '350704/jsbf.png', name: '粗格栅', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '350704/xgs.png', name: '细格栅', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350704/ecc.png', name: '二沉池', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350704/shc.png', name: '生化池', structureTypeId: '53', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350704/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350704/gxcdc.png', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350704/jyj.png', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350704/glj.png', name: '过滤间', structureTypeId: '75', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '350704/jlj.png', name: '加氯间', structureTypeId: '22', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '350704/jlj.png', name: '加氯间', structureTypeId: '22', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350704/nsc.png', name: '浓缩池', structureTypeId: '60', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '350704/tsjf.png', name: '脱水机房', structureTypeId: '61', structureNo: '00001' },
            ]
        }, {
            stationId: '410402', stationName: '平顶山第二污水处理厂', structureList: [
                { processSection: 'ycld', processSectionImage: '410402/jsbf01.jpg', name: '粗格栅及进水泵房', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '410402/xgs02.jpg', name: '细格栅及曝气沉砂', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/yhg03.jpg', name: '氧化沟', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/jqtjxt06.jpg', name: '甲醇投加系统', structureTypeId: '78', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/swcc05.jpg', name: '生物除臭', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410402/gxcdc11.jpg', name: '沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410402/ectsbf08.jpg', name: '二次提升泵房', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410402/jyj12.jpg', name: '加药间及空压机房', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410402/lc10.jpg', name: '机械混合池及活性砂滤池', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '410402/csbf13.jpg', name: '紫外消毒渠', structureTypeId: '64', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/wnbf09.jpg', name: '配水井及污泥泵房', structureTypeId: '63', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/cnc04.jpg', name: '储泥池', structureTypeId: '77', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410402/tsjf07.jpg', name: '脱水机房', structureTypeId: '61', structureNo: '00001' },
            ]
        }, {
            stationId: '410403', stationName: '平顶山第三污水处理厂', structureList: [
                { processSection: 'ycld', processSectionImage: '410403/jsbf.png', name: '粗格栅及进水泵房', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '410403/xgs.png', name: '细格栅及旋流沉砂池', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410403/byhg.png', name: '北厌氧池及北氧化沟', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410403/nyhg.png', name: '南厌氧池及南氧化沟', structureTypeId: '66', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '410403/yyc.png', name: '二期厌氧池', structureTypeId: '66', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '410403/ecc01.png', name: '二沉池配水井及三个泵房', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410403/ecc02.png', name: '二期二沉池污泥泵房提升泵房', structureTypeId: '54', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '410403/swfyc.png', name: '二期反应沉淀池', structureTypeId: '05', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410403/lc01.png', name: '一期1#D型滤池', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410403/lc02.png', name: '一期2#D型滤池', structureTypeId: '08', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '410403/lc03.png', name: '一期3#D型滤池', structureTypeId: '08', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '410403/lc04.png', name: '一期4#D型滤池', structureTypeId: '08', structureNo: '00004' },
                { processSection: 'sdcld', processSectionImage: '410403/lc05.png', name: '二期1#D型滤池', structureTypeId: '08', structureNo: '00005' },
                { processSection: 'sdcld', processSectionImage: '410403/lc06.png', name: '二期2#D型滤池', structureTypeId: '08', structureNo: '00006' },
                { processSection: 'sdcld', processSectionImage: '410403/lc07.png', name: '二期3#D型滤池', structureTypeId: '08', structureNo: '00007' },
                { processSection: 'sdcld', processSectionImage: '410403/lc08.png', name: '二期4#D型滤池', structureTypeId: '08', structureNo: '00008' },
                { processSection: 'sdcld', processSectionImage: '410403/fcxj.png', name: '反冲洗间', structureTypeId: '19', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '410403/csjcc.png', name: '出水接触池', structureTypeId: '11', structureNo: '00001' },
            ]
        }, {
            stationId: '410401', stationName: '平顶山第一污水处理厂', structureList: [
                { processSection: 'ycld', processSectionImage: '410401/buohuo02.PNG', name: '预处理', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410401/buohuo03.png', name: 'A组氧化沟', structureTypeId: '66', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410401/buohuo04.png', name: 'B组氧化沟', structureTypeId: '66', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '410401/buohuo05.png', name: 'C组氧化沟', structureTypeId: '66', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '410401/buohuo09.png', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410401/buohuo08.png', name: '至活性沉沙池', structureTypeId: '69', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '410401/buohuo06.png', name: '综合', structureTypeId: '11', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410401/buohuo07.png', name: '污泥浓缩脱水间', structureTypeId: '17', structureNo: '00001' },
            ]
        }, {
            stationId: '410701', stationName: '新乡骆驼湾', structureList: [
                { processSection: 'ycld', processSectionImage: '410701/jsbf01.PNG', name: '进水泵房', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '410701/xgs01.png', name: '细格栅1，2', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '410701/xgs02.png', name: '细格栅3，4', structureTypeId: '71', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '410701/swc01.png', name: '生物池1，2', structureTypeId: '53', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/swc02.png', name: '生物池3，4', structureTypeId: '53', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '410701/swc02.png', name: '内回流泵', structureTypeId: '53', structureNo: '00003' },
                { processSection: 'shcld', processSectionImage: '410701/gfjf.png', name: '鼓风机房', structureTypeId: '18', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/ecc.png', name: '二沉池', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/wnbf.png', name: '污泥泵房', structureTypeId: '63', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/wnnsc.png', name: '污泥浓缩池', structureTypeId: '60', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/ccdy.png', name: '除臭单元', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/xhsx.png', name: '循环水箱', structureTypeId: '70', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '410701/wnts.png', name: '污泥脱水', structureTypeId: '17', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/jydy.png', name: '加药单元', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '410701/ectsbf.png', name: '二次提升泵房', structureTypeId: '59', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410701/gxcdc.png', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410701/gxcdcwnbf.png', name: '高效沉淀池污泥泵房', structureTypeId: '63', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '410701/fxhlc.png', name: '反硝化深床滤池', structureTypeId: '56', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '410701/fcxcj.png', name: '反冲洗车间', structureTypeId: '19', structureNo: '00001' },
                { processSection: 'csd', processSectionImage: '410701/zxjc.png', name: '在线监测', structureTypeId: '11', structureNo: '00001' },
            ]
        }, {
            stationId: '130201', stationName: '乐亭污水厂', structureList: [
                { processSection: 'ycld', processSectionImage: '130201/jsbf01.PNG', name: '进水泵房', structureTypeId: '01', structureNo: '00001' },
                { processSection: 'ycld', processSectionImage: '130201/csc05.PNG', name: '沉砂池', structureTypeId: '71', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/swfyc06.PNG', name: 'AAO反应池', structureTypeId: '05', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/swcc15.PNG', name: '1#生物除臭', structureTypeId: '70', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/swcc16.PNG', name: '2#生物除臭', structureTypeId: '70', structureNo: '00002' },
                { processSection: 'shcld', processSectionImage: '130201/ecc07.PNG', name: '二沉池&泵房', structureTypeId: '54', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/jyj08.PNG', name: '加药间', structureTypeId: '21', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/jlj13.PNG', name: '加氯间', structureTypeId: '22', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/jccg04.PNG', name: '甲醇储罐', structureTypeId: '79', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/jcjyj14.PNG', name: '甲醇加药间', structureTypeId: '78', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/sjshc12.PNG', name: '水解酸化池', structureTypeId: '80', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/wnbf02.PNG', name: '污泥泵房', structureTypeId: '63', structureNo: '00001' },
                { processSection: 'shcld', processSectionImage: '130201/tscj03.PNG', name: '脱水车间', structureTypeId: '61', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '130201/gxcdc09.PNG', name: '高效沉淀池', structureTypeId: '55', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '130201/slc10.PNG', name: '砂滤池', structureTypeId: '08', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '130201/clzt17.PNG', name: '臭氧&超滤总图', structureTypeId: '42', structureNo: '00006' },
                { processSection: 'sdcld', processSectionImage: '130201/clcyzt18.PNG', name: '臭氧&超滤臭氧总图', structureTypeId: '42', structureNo: '00004' },
                { processSection: 'sdcld', processSectionImage: '130201/clcyyb19.PNG', name: '臭氧&超滤臭氧仪表', structureTypeId: '42', structureNo: '00002' },
                { processSection: 'sdcld', processSectionImage: '130201/cyyb20.PNG', name: '臭氧&超滤仪表', structureTypeId: '42', structureNo: '00003' },
                { processSection: 'sdcld', processSectionImage: '130201/cljy21.PNG', name: '臭氧&超滤加药', structureTypeId: '42', structureNo: '00001' },
                { processSection: 'sdcld', processSectionImage: '130201/cltfzh22.PNG', name: '臭氧&超滤碳粉&中和', structureTypeId: '42', structureNo: '00005' },
                { processSection: 'csd', processSectionImage: '130201/gylc11.PNG', name: '工艺流程', structureTypeId: '64', structureNo: '00001' },
            ]
        }
    ],
    dict: [],
    parameterIdList: [],
    init: function () {
        let self = this;
        self.initControls();
        self.load();
    },
    initControls: function () {
        let self = this;
        self.stationId = $.request('stationId');
        var sc = self.filterData();
        let isSelected = false;
        if (!$.isNullOrEmpty(self.stationId)) {
            $.each(sc, function (i, n) {
                if (n.value == self.stationId) {
                    n.selected = true;
                    isSelected = true;
                }
            });
        }
        //没有场站数据，显示空页面
        if (sc.length == 0) {
            self.showNoData();
            return;
        }
        if (!isSelected) {
            sc[0].selected = true;
            self.stationId = sc[0].value;
        }

        $.each(self.config, function (i, n) {
            if (n.stationId == self.stationId) {
                self.structureList = n.structureList;
                self.stationName = n.stationName;
            }
        });

        $('#szjhc')._combobox({
            width: 150,
            height: 30,
            panelHeight: 'auto',
            panelWidth: 'auto',
            editable: false,
            icons: [],
            prompt: '请选择',
            data: sc,
            onSelect: function (record) {
                if (self.isLoad == null) {
                    self.isLoad = true;
                    return;
                }
                location.href = $.format('FlowTwo.html?stationId={0}', record.value);
            }
        });

        $('#ycldLink,#shcldLink,#sdcldLink,#csdLink')._menubutton({ plain: false, width: 100 });

        let structureTypeId = $.request('structureTypeId');
        let structureNo = $.request('structureNo');
        let structure = null;
        $.each(self.structureList, function (i, n) {
            if (n.structureTypeId == structureTypeId && n.structureNo == structureNo) {
                structure = n;
            }
            let id = '#' + n.processSection;
            let html = $.format('<div class="ui-left-menu-row"><a href="FlowTwo.html?stationId={0}&structureTypeId={1}&structureNo={2}" class="ui-left-structure-link">{3}</a></div>'
                , self.stationId
                , n.structureTypeId
                , n.structureNo
                , n.name);
            $(id).append(html);
        });
        if (!$.isNullOrEmpty(structureTypeId) && !$.isNullOrEmpty(structureNo) && structure == null) {
            self.showEmpty();
            return;
        }
        if (self.structureList.length > 0) {
            if (structure == null) {
                structure = self.structureList[0];
            }
            self.structureTypeId = structure.structureTypeId;
            self.structureNo = structure.structureNo;
            let processSectionImage = structure.processSectionImage;
            $('.ui-main-box').css('background-image', $.format('url(../Styles/FlowImage/{0})', processSectionImage));
        }

        $.initControls();
    },
    filterData: function () {
        let self = this;
        //let token = $.cookie('EL-ADMIN-TOEKN');
        //if ($.isNullOrEmpty(token)) {
        //    return [];
        //}
        //let permissionInfo = null;
        //$.ajax({
        //    url: '../../prod-api/api/users/queryDeptId',
        //    type: 'GET',
        //    async: false,
        //    headers: { Authorization: token },
        //    success: function (d) {
        //        permissionInfo = d;
        //    }
        //});
        let permissionInfo = {
            "all": false,
            "idList": [
               350201
                ,350204
                ,350205
                ,350206
                ,350207
                ,350208
                ,350209
                ,350202
                ,350203
                ,350501
                ,350502
                ,350701
                ,350702
                ,350704
                ,410401
                ,410402
                ,410403
                ,410701
                ,130201
            ]
        };
        if (permissionInfo.all == null) {
            return [];
        }
        if (permissionInfo.all) {
            return self.allStation;
        } else {
            let result = [];
            $.each(self.allStation, function (i, m) {
                $.each(permissionInfo.idList, function (j, n) {
                    if (m.value == n.toString()) {
                        result.push(m);
                    }
                });
            });
            return result;
        }
    },
    load: function () {
        let self = this;
        var getInput = self.getQueryData();
        $.ajax({
            showLoading: false,
            url: '../api/services/common/publicQueryData/GetParameterListByGroup',
            type: 'POST',
            data: JSON.stringify(getInput),
            contentType: 'application/json',
            success: function (data) {
                if (data.Success) {
                    var result = data.Result;
                    $.each(result.Items, function (index, item) {
                        $.each(item.Data, function (l, q) {
                            if (!$.isNullOrEmpty(q.Text)) {
                                q.Value = q.Text;
                            }
                            self.parameterIdList.push(q.Id);
                            q.view = function () {
                                let data = { SensorName: this.TagName(), StationName: self.stationName, ParameterId: this.Id(), Unit: this.Unit() };
                                $.openPage('查看历史数据', 'FlowQueryData.html', null, data, 1200, 800);
                            }
                        });
                    });
                    console.log(result.Items);
                    //$.each(result.Items, function (l, q) {
                    //    if (!$.isNullOrEmpty(q.Text)) {
                    //        q.Value = q.Text;
                    //    }
                    //    self.parameterIdList.push(q.Id);
                    //    q.view = function () {
                    //        let data = { SensorName: this.Name(), StationName: self.stationName, ParameterId: this.Id(), Unit: this.Unit() };
                    //        $.openPage('查看历史数据', 'FlowQueryData.html', null, data, 1200, 800);
                    //    }
                    //});
                    self.viewModel = ko.mapping.fromJS(result);
                    //加载站点
                    ko.applyBindings(self.viewModel);
                    //设置dict
                    $.each(self.viewModel.Items(), function (i, n) {
                        $.each(n.Data(), function (j,m) {
                                self.dict[m.Id()] = m.Value;
                        });
                    });

                    //定时10s一次刷新数据
                    //setInterval(function () {
                    //    self.refreshData();
                    //}, 10000);
                } else {
                    $.alert('提示', data.Error.Message || '错误', 'error');
                }
            },
            error: function (hr) {

            }
        });
    },
    getQueryData: function () {
        let self = this;
        return {
            StationId: self.stationId,
            StationName: self.stationName,
            StructureTypeIdList: [self.structureTypeId],
            StructureNoList: [self.structureNo]
        };
    },
    refreshData: function () {
        let self = this;
        var filterData = self.parameterIdList;
        $.ajax({
            showLoading: false,
            url: '../api/services/common/publicQueryData/RefreshParameterList',
            type: 'POST',
            data: JSON.stringify(filterData),
            contentType: 'application/json',
            success: function (data) {
                $.each(data.Result, function (i, n) {
                    if ($.isFunction(self.dict[n.ParameterId])) {
                        if (!$.isNullOrEmpty(n.Text) && self.dict[n.ParameterId]() != n.Text) {
                            self.dict[n.ParameterId](n.Text);
                        } else if ($.isNullOrEmpty(n.Text) && self.dict[n.ParameterId]() != n.Value) {
                            self.dict[n.ParameterId](n.Value);
                        }
                    }
                    if (self.dict[n.ParameterId] == null) {
                        console.log(n.ParameterId);
                    }
                });
            }
        });
    },
    showEmpty: function () {
        $('body').children().hide();
        $.alert('警告', '找不到对应的构筑物', 'warning');
    },
    showNoData: function () {
        $('body').empty();
        $('body').append('<div style="width:200px;height:200px;margin:0 auto;padding-top:100px;;color: #404040;font-size:16px;text-align:center;">暂无数据</div>');
    },
    close: function () {
        let self = this;
        $.closePage();
    },
    closeAndCall: function () {
        $.closePageAndCallback();
    }
};