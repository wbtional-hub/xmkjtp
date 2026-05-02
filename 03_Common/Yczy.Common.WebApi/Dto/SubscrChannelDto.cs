using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Yczy.Common.WebApi
{
    public class SubscrChannelDto
    {
        public Guid WebsocketId
        { get; set; }

        public string Channel
        { get; set; }
    }
}