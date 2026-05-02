var vm = new Vue({
    el: '#qrcode',
    beforeCreate() {
        // this.init();
    },
    async created() {
        this.init();
        this.initListener();
        await this.handleAutoLogin();
    },
    destroyed() {
        this.removeListener();
    },
    data: {
        login: true,
        trtcCalling: null,
        loginUserId: '',
        loginUserName: '',
        answerUserId: '20',
        answerUserName: '平台管理者',
        userSig: '',

        video: false,
        hangupText: '取消',
        connect: false, //是否接通
        userList: [{
            userId: commonOpt.getQueryString('loginuserid')
        }], //接通后赋值
        micStatus: true, //麦克风状态
        incomingCall: false, //接收者：是否来电了
		callTypeTxt: '语音', //接收者：接收的类型名称
		sponsor: '' //接收者：查看发送者userid
    },
    watch: {
        userList(new1, old1) {
            console.log('=====');
            if (this.video) {
                this.trtcCalling.startLocalView({
                    userID: this.userList[0].userId,
                    videoViewDomID: 'video' + this.userList[0].userId
                });
                this.$nextTick(() => {
                    this.trtcCalling.startRemoteView({
                        userID: this.userList[1].userId,
                        videoViewDomID: 'video' + this.userList[1].userId
                    });
                })
            }
            this.hangupText = '挂断';
            this.connect = true;
        }
    },
    methods: {
        init() {
            console.log('init');
            this.loginUserId = commonOpt.getQueryString('loginuserid');
            let loginUserName = commonOpt.getQueryStringAndDecode('loginUserName');
            this.loginUserName = loginUserName || '';
            if (!this.loginUserId) {
                mui.toast('二维码无效');
                return;
            }
            $('.callBtn li.mui-disabled').removeClass('mui-disabled');
            const config = genTestUserSig(this.loginUserId);
            const sdkAppId = config.sdkAppId;
            this.userSig = config.userSig;
            let options = {
                SDKAppID: sdkAppId
            };
            this.trtcCalling = new TRTCCalling(options);
        },
        async handleAutoLogin() {
            if (!this.loginUserId) {
                return;
            }
            console.log('handleAutoLogin');
            //登录
            let promise = this.trtcCalling.login({
                userID: this.loginUserId,
                userSig: this.userSig
            });
            promise.then(() => {
                //success
                let promise = this.trtcCalling.setSelfInfo({
                    nickName: this.loginUserName,
                    avatar: 'https://oah5.zhhzz.cn/css/call/touxiang1.png'
                });
                promise.then(() => {
                    console.log('success');
                }).catch(error => {
                    console.log('setSelfInfo error:', error)
                });
            }).catch(error => {
                console.log('login error:', error)
            });
        },
        initListener() {
            var self = this;
            if (!this.loginUserId) {
                return;
            }
            // 远端用户呼叫
            self.trtcCalling.on(TRTCCalling.EVENT.INVITED, this.handleNewInvitationReceived);
            // 远端用户接听
            self.trtcCalling.on(TRTCCalling.EVENT.USER_ACCEPT, this.handleUserAccept);
            // 远端用户拒绝
            self.trtcCalling.on(TRTCCalling.EVENT.REJECT, this.handleInviteeReject);
            // 用户进房
            self.trtcCalling.on(TRTCCalling.EVENT.USER_ENTER, this.handleUserEnter);
            //超时无应答
            self.trtcCalling.on(TRTCCalling.EVENT.NO_RESP, this.handleNoResponse);
            //打开关闭摄像头
            self.trtcCalling.on(TRTCCalling.EVENT.USER_VIDEO_AVAILABLE, this.handleUserVideoChange);
            //本次通话结束
            self.trtcCalling.on(TRTCCalling.EVENT.CALL_END, this.handleCallingEnd);
            //接收者 通话被取消
            self.trtcCalling.on(TRTCCalling.EVENT.CALLING_CANCEL, this.handleCallingCancel);
            //正在通话，忙线中
            self.trtcCalling.on(TRTCCalling.EVENT.LINE_BUSY, this.handleLineBusy);
            //作为被邀请方会收到，收到该回调说明本次通话超时未应答
            self.trtcCalling.on(TRTCCalling.EVENT.CALLING_TIMEOUT, this.handleCallingTimeout);
        },
        removeListener() {
            var self = this;
            // 远端用户呼叫
            self.trtcCalling.off(TRTCCalling.EVENT.INVITED, function () { });
            // 远端用户接听
            self.trtcCalling.off(TRTCCalling.EVENT.USER_ACCEPT, function () { });
            // 远端用户拒绝
            self.trtcCalling.off(TRTCCalling.EVENT.REJECT, function () { });
            // 用户进房
            self.trtcCalling.off(TRTCCalling.EVENT.USER_ENTER, function () { });
            //超时无应答
            self.trtcCalling.off(TRTCCalling.EVENT.NO_RESP, function () { });
            //打开关闭摄像头
            self.trtcCalling.off(TRTCCalling.EVENT.USER_VIDEO_AVAILABLE, function () { });
            //本次通话结束
            self.trtcCalling.off(TRTCCalling.EVENT.CALL_END, function () { });
            //接收者 通话被取消
            self.trtcCalling.off(TRTCCalling.EVENT.CALLING_CANCEL, function () { });
            //正在通话，忙线中
            self.trtcCalling.off(TRTCCalling.EVENT.LINE_BUSY, function () { });
            //作为被邀请方会收到，收到该回调说明本次通话超时未应答
            self.trtcCalling.off(TRTCCalling.EVENT.CALLING_TIMEOUT, function () { });
        },
        async handleNewInvitationReceived(payload) {
            console.log('接收者：请接听' + JSON.stringify(payload));
            if (payload.inviteData && payload.inviteData.callType == 2) {
                vm.video = true;
                vm.callTypeTxt = '视频';
            }
        },
        handleUserAccept() {
            console.log('发送者：对方已接听');
        },
        handleInviteeReject() {
            console.log('发送者：对方拒绝接听');
            this.showMsgClose('对方拒绝接听');
        },
        handleUserEnter({
            userID
        }) {
            console.log('用户进房' + JSON.stringify({
                userID
            }));
            if (userID) {
                this.userList.push({
                    userId: userID
                });
            }
        },
        handleNoResponse() {
            //超时无应答
            this.showMsgClose('对方无应答，请稍后再呼叫');
        },
        handleCallingTimeout() {
            //超时无应答
            this.showMsgClose('对方无应答，请稍后再呼叫');
        },
        handleUserVideoChange(payload) {
            //对方是否关闭摄像头
            console.log('是否关闭摄像头' + JSON.stringify(payload));
            console.log('是否关闭摄像头：' + payload.isVideoAvailable);
            if (!payload.isVideoAvailable) { //远端关闭摄像头
                this.btnSwitchToAudioCall();
            }
        },
        handleCallingEnd() {
            //本次通话结束
            if (this.connect) {
                this.showMsgClose('通话结束');
            }
        },
        handleCallingCancel() {
            //被取消
            console.log('被取消');
            this.showMsgClose('来电被取消了');
        },
        handleLineBusy() {
            //忙线中
            this.showMsgClose('对方在通话中');
        },
        showMsgClose(msg) {
            setTimeout(() => {
                this.login = true;
                this.connect = false;
            }, 500);
            if (msg) {
                mui.showToast(msg);
            }
        },
        //操作
        btnCallAudio() {
            if (!this.loginUserId) {
                return;
            }
            this.login = false;
            this.video = false;
            // 可参考 Web/src/components/video-call/index.vue 或 Web/src/components/audio-call/index.vue
            this.trtcCalling.call({
                userID: this.answerUserId, //用户 ID
                type: this.video ? 2 : 1, //通话类型，0-未知， 1-语音通话，2-视频通话
                timeout: 60 //邀请超时时间, 单位 s(秒)
            });
        },
        btnCallVideo() {
            if (!this.loginUserId) {
                return;
            }
            this.login = false;
            this.video = true;
            // 可参考 Web/src/components/video-call/index.vue 或 Web/src/components/audio-call/index.vue
            this.trtcCalling.call({
                userID: this.answerUserId, //用户 ID
                type: this.video ? 2 : 1, //通话类型，0-未知， 1-语音通话，2-视频通话
                timeout: 60 //邀请超时时间, 单位 s(秒)
            });
        },
        btnOpenCamera() {
            //开启摄像头
            this.trtcCalling.openCamera();
        },
        btnCloseCamera() {
            //关闭摄像头
            this.trtcCalling.closeCamera();
        },
        btnMic() {
            //麦克风开启 关闭
            if (this.micStatus) {
                this.trtcCalling.setMicMute(true); // 关闭麦克风
                this.micStatus = false;
                $(event.currentTarget).children('.open').removeClass('open').addClass('close');
                $(event.currentTarget).children('.text').text('麦克风已关');
                mui.showToast('麦克风已关');
            } else {
                this.trtcCalling.setMicMute(false); // 开启麦克风
                this.micStatus = true;
                $(event.currentTarget).children('.close').removeClass('close').addClass('open');
                $(event.currentTarget).children('.text').text('麦克风已开');
                mui.showToast('麦克风已开');
            }
        },
        //发送者：取消拨打
        btnHangup: function () {
            this.trtcCalling.hangup();
            if (!this.connect) {
                this.showMsgClose('已取消');
            }
        },
        //接收者：接听
        btnAnswerHandleUserAccept: function () {
            this.trtcCalling.accept();
            this.connect = true;
        },
        //接收者：拒绝接听
        btnAnswerHandleInviteeReject: function () {
            this.trtcCalling.reject();
            this.showMsgClose('已拒绝');
        },
        // 视频通话切换语音通话
        btnSwitchToAudioCall: function () {
            //mui.showToast('切换为语音通话')
            this.trtcCalling.switchToAudioCall();
            this.video = false;
        },
        //接收者：拒绝接听
		btnAnswerHandleInviteeReject: function() {
			this.trtcCalling.reject();
			this.showMsgClose('已拒绝');
		},
		// 视频通话切换语音通话
		btnSwitchToAudioCall: function() {
			//mui.showToast('切换为语音通话')
			this.trtcCalling.switchToAudioCall();
			this.video = false;
		}
    }
});