using Abp.Web.Models;
using Abp.WebApi.Controllers;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using RestSharp;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;
using Yczy.Common.Service;
using Yczy.Core;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 接收器
    /// </summary>
    public class ReceiverController : AbpApiController
    {
        private readonly RestClient _restClient = new RestClient("https://open.ys7.com");

        private readonly IReportDataAppService _reportDataAppService;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="reportDataAppService"></param>
        public ReceiverController(IReportDataAppService reportDataAppService)
        {
            _reportDataAppService = reportDataAppService;
        }

        /// <summary>
        /// 保存
        /// </summary>
        /// <param name="data"></param>
        /// <returns></returns>
        [HttpPost]
        [DontWrapResult]
        public bool Save([FromBody] List<CreateReportDataDto> data)
        {
            _reportDataAppService.BatchCreate(data);
            return true;
        }

        /// <summary>
        /// 获取当前时间
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        [DontWrapResult]
        public DateTime GetNowTime()
        {
            return DateTime.Now;
        }

        /// <summary>
        /// 发起语音通话
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        [DontWrapResult]
        public RemindResponseDto Remind()
        {
            var request = System.Web.HttpContext.Current.Request;
            string jsonData = null;
            using (StreamReader reader = new StreamReader(request.InputStream, request.ContentEncoding))
            {
                jsonData = reader.ReadToEnd();
            }
            if (!string.IsNullOrWhiteSpace(jsonData))
            {
                WebhookMessage msg = JsonConvert.DeserializeObject<WebhookMessage>(jsonData);
                if (msg!=null && msg.header.type == "ys.open.isapi")
                {
                    this.Logger.Info(JsonConvert.SerializeObject(msg));
                    //发起语音通话
                    string url = string.Format(CALL_URL, msg.header.deviceId, GetAccessToken());
                    url = HttpUtility.UrlEncode(url);
                    SendChanMessage(CHANNEL_NAME, url, MSG_TYPE);
                    return new RemindResponseDto() { messageId = msg.header.messageId };
                }
                else
                {
                    return null;
                }
            }
            return null;
        }

        /// <summary>
        /// 发送频道消息
        /// </summary>
        /// <param name="chan">频道名</param>
        /// <param name="data">数据</param>
        /// <param name="msgType">消息类型</param>
        private void SendChanMessage(string chan, object data, string msgType = "text")
        {
            var msgInfo = new MessageInfo(chan, new Msg(data, msgType));
            this.Logger.Info(JsonConvert.SerializeObject(msgInfo));
            ImHelper.SendChanMessage(Guid.Empty, chan, msgInfo);
        }

        const string CALL_URL = "WebCalling.html?url=ezopen://open.ys7.com/{0}/1.live&accessToken={1}&themeId=0ebebbc308754eff97330d3c6a080136&env=&callTime=%27%27";
        const string APP_KEY = "3376563cfa23407d99b5b467f4b9e17d";
        const string SECRET = "2de17aef477cecdc478f974c505a9fae";
        const string GET_TOKEN_URL = "api/lapp/token/get";
        const string YSY_ACCESS_TOKEN = "YsyAccessToken";
        const string CHANNEL_NAME = "Call";
        const string MSG_TYPE = "call";

        /// <summary>
        /// 获取AccessToken
        /// </summary>
        /// <returns></returns>
        private string GetAccessToken()
        {
            string at = RedisHelper.Get(YSY_ACCESS_TOKEN);
            if (string.IsNullOrWhiteSpace(at))
            {
                IRestRequest request = new RestRequest(GET_TOKEN_URL, DataFormat.None);
                request.AddParameter("appKey", APP_KEY, ParameterType.QueryString);
                request.AddParameter("appSecret", SECRET, ParameterType.QueryString);
                var response = _restClient.Post<YsyDto>(request);
                if (response.IsSuccessful && response.StatusCode == HttpStatusCode.OK)
                {
                    var ts = DateTimeHelper.GetDateTime(response.Data.data.expireTime).AddHours(-1) - DateTime.Now;
                    RedisHelper.Set(YSY_ACCESS_TOKEN, response.Data.data.accessToken, ts);
                    return response.Data.data.accessToken;
                }
            }
            return at;
        }
    }
}
