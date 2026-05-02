using Abp.Extensions;
using Flurl;
using Flurl.Http;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Threading.Tasks;
using System.Web;

namespace Yczy.Core
{
    /// <summary>
    /// 微信管理器
    /// </summary>
    public class WechatManager : IWechatManager
    {
        const int SUCCESS = 0;

        const string GET_OPENID_URL = "https://api.weixin.qq.com/sns/oauth2/access_token";

        private string _appId = ConfigurationManager.AppSettings["AppId"];

        private string _appSecret = ConfigurationManager.AppSettings["AppSecret"];

        /// <summary>
        /// 获取OpenId
        /// </summary>
        /// <param name="code"></param>
        /// <returns></returns>
        public string GetOpenId(string code)
        {
            GetOpenIdDto result = GET_OPENID_URL
                .SetQueryParam("grant_type", "authorization_code")
                .SetQueryParam("appid", _appId)
                .SetQueryParam("secret", _appSecret)
                .SetQueryParam("code", code)
                .GetJsonAsync<GetOpenIdDto>()
                .GetAwaiter()
                .GetResult();
            if (SUCCESS.Equals(result.errcode))
            {
                return result.openid;
            }
            return null;
        }
    }
}