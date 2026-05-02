using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 发送频道消息
    /// </summary>
    public class SendChanMessageDto
    {
        public Guid? SenderClientId
        { get; set; }

        public string Chan
        { get; set; }

        public object Message
        { get; set; }
    }
}