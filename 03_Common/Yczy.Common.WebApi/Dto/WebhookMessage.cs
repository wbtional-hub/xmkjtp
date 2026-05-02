using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Yczy.Common.WebApi
{
    public class WebhookMessage
    {
        public WebhookMessageHeader header
        { get; set; }

        public object body
        { get; set; }
    }
}