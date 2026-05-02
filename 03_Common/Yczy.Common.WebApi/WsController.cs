using Abp.WebApi.Controllers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// WebSocket
    /// </summary>
    public class WsController : AbpApiController
    {
        private string GetClientIP()
        {
            string result = HttpContext.Current.Request.ServerVariables["HTTP_X_FORWARDED_FOR"];
            if (string.IsNullOrEmpty(result))
            {
                result = HttpContext.Current.Request.ServerVariables["REMOTE_ADDR"];
            }
            return result;
        }

        /// <summary>
        /// 获取Guid
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public string GetGuid()
        {
            return Guid.NewGuid().ToString();
        }

        /// <summary>
        /// 获取websocket地址
        /// </summary>
        /// <param name="websocketId">本地标识，若无则不传，接口会返回新的，请保存本地localStoregy重复使用</param>
        /// <returns></returns>
        [HttpGet]
        public object PreConnect([FromUri] Guid? websocketId)
        {
            if (websocketId == null) websocketId = Guid.NewGuid();
            var wsserver = ImHelper.PrevConnectServer(websocketId.Value, GetClientIP());
            return new
            {
                code = 1,
                server = wsserver,
                websocketId = websocketId
            };
        }

        /// <summary>
        /// 离线
        /// </summary>
        /// <param name="websocketId"></param>
        /// <returns></returns>
        [HttpGet]
        public object Offline([FromUri] Guid websocketId)
        {
            ImHelper.ForceOffline(websocketId);
            return new
            {
                code = 1
            };
        }


        /// <summary>
        /// 群聊，获取群列表
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public object GetChannels()
        {
            return new
            {
                code = 1,
                channels = ImHelper.GetChanList().Select(a => new { a.chan, a.online })
            };
        }


        /// <summary>
        /// 群聊，绑定消息频道
        /// </summary>
        /// <param name="subscrChannelDto"></param>
        /// <returns></returns>
        [HttpPost]
        public object SubscrChannel(SubscrChannelDto subscrChannelDto)
        {
            ImHelper.JoinChan(subscrChannelDto.WebsocketId, subscrChannelDto.Channel);
            return new
            {
                code = 1
            };
        }

        /// <summary>
        /// 发送频道消息
        /// </summary>
        /// <returns></returns>
        [HttpPost]
        public object SendChanMessage(SendChanMessageDto sendChanMessageDto)
        {
            ImHelper.SendChanMessage(sendChanMessageDto.SenderClientId ?? Guid.Empty, sendChanMessageDto.Chan, sendChanMessageDto.Message);
            return new
            {
                code = 1
            };
        }
    }
}
