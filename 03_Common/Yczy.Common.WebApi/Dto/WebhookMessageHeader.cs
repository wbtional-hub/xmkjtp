using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Yczy.Common.WebApi
{
    public class WebhookMessageHeader
    {
        public string messageId
        { get; set; }

        public string deviceId
        { get; set; }

        /**
         * 消息类型，需向消息管道服务申请
         */
        public string type
        { get; set; }

        public int channelNo
        { get; set; }

        public long messageTime
        { get; set; }
    }
}