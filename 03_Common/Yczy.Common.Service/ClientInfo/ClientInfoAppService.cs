using Abp.Application.Services;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;

namespace Yczy.Common.Service
{
    /// <summary>
    /// 客户端信息
    /// </summary>
    public class ClientInfoAppService : ApplicationService, IClientInfoAppService
    {
        /// <summary>
        /// 获取客户端信息
        /// </summary>
        /// <returns></returns>
        public JObject GetInfo()
        {
            JObject ret = new JObject();
            foreach (string key in HttpContext.Current.Request.Headers.AllKeys)
            {
                ret[key] = HttpContext.Current.Request.Headers[key];
            }
            return ret;
        }
    }
}
