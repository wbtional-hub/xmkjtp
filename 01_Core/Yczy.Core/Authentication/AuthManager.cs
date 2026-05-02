using System;
using System.Collections.Generic;
using System.Web;
using System.Web.Security;
using Newtonsoft.Json;
using System.Security.Claims;
using Newtonsoft.Json.Linq;
using Abp.Runtime.Security;

namespace Yczy.Core
{
    /// <summary>
    /// 认证管理器
    /// </summary>
    public class AuthManager
    {
        const string USER_NAME = "UserName";
        const string REAL_NAME = "RealName";
        const string USER_ID = "UserId";
        const string TENANT_ID = "TenantId";

        /// <summary>
        /// 登录
        /// </summary>
        /// <param name="userName"></param>
        /// <param name="userId"></param>
        /// <param name="tenantId"></param>
        public static void Login(string userName, string realName, string userId, string tenantId)
        {
            if (string.IsNullOrEmpty(userName))
                throw new ArgumentNullException(USER_NAME);

            if (string.IsNullOrEmpty(realName))
                throw new ArgumentNullException(REAL_NAME);

            if (string.IsNullOrEmpty(userId))
                throw new ArgumentNullException(USER_ID);

            JObject userData = new JObject();
            userData.Add(REAL_NAME, JToken.FromObject(realName));
            userData.Add(USER_ID, JToken.FromObject(userId));
            userData.Add(TENANT_ID, string.IsNullOrWhiteSpace(tenantId) ? null : JToken.FromObject(tenantId));


            // 1.把需要保存的用户数据转成一个字符串。
            string data = JsonConvert.SerializeObject(userData);

            //设置过期时间
            int expiration = (int)FormsAuthentication.Timeout.TotalMinutes;
            DateTime expirationTime = DateTime.Now.AddMinutes(expiration);

            // 2.创建一个FormsAuthenticationTicket，它包含登录名以及额外的用户数据。
            FormsAuthenticationTicket ticket = new FormsAuthenticationTicket(2, userName, DateTime.Now, expirationTime, true, data);

            // 3.加密Ticket，变成一个加密的字符串。
            string cookieValue = FormsAuthentication.Encrypt(ticket);

            // 4.根据加密结果创建登录Cookie
            HttpCookie cookie = new HttpCookie(FormsAuthentication.FormsCookieName, cookieValue);
            cookie.HttpOnly = true;
            cookie.Secure = FormsAuthentication.RequireSSL;
            cookie.Domain = FormsAuthentication.CookieDomain;
            cookie.Path = FormsAuthentication.FormsCookiePath;
            if (expiration > 0)
                cookie.Expires = expirationTime;

            HttpContext context = HttpContext.Current;
            if (context == null)
            {
                throw new InvalidOperationException();
            }

            // 5.写登录Cookie
            context.Response.Cookies.Remove(cookie.Name);
            context.Response.Cookies.Add(cookie);
        }

        /// <summary>
        /// 退出
        /// </summary>
        public static void Logout()
        {
            FormsAuthentication.SignOut();
        }

        /// <summary>
        /// 设置用户信息
        /// </summary>
        /// <param name="context"></param>
        public static void TrySetUserInfo(HttpContext context)
        {
            if (context == null)
            {
                throw new ArgumentNullException("context");
            }

            // 1. 读登录Cookie
            HttpCookie cookie = context.Request.Cookies[FormsAuthentication.FormsCookieName];
            if (cookie == null || string.IsNullOrEmpty(cookie.Value))
            {
                //设置一个空值
                return;
            }

            try
            {
                JObject userData = null;
                // 2. 解密Cookie值，获取FormsAuthenticationTicket对象
                FormsAuthenticationTicket ticket = FormsAuthentication.Decrypt(cookie.Value);
                if (ticket != null && !string.IsNullOrEmpty(ticket.UserData))
                {
                    // 3. 还原用户数据
                    userData = JsonConvert.DeserializeObject<JObject>(ticket.UserData);
                }
                if (ticket != null && userData != null)
                {
                    //4. 构造我们的MyFormsPrincipal实例，重新给context.User赋值。
                    var clamis = new List<Claim>();
                    clamis.Add(new Claim(AbpClaimTypes.UserId, userData[USER_ID].ToString()));
                    clamis.Add(new Claim(AbpClaimTypes.TenantId, userData[TENANT_ID] == null ? null : userData[TENANT_ID].ToString()));
                    clamis.Add(new Claim(REAL_NAME, userData[REAL_NAME].ToString()));
                    ClaimsIdentity identity = new ClaimsIdentity(new FormsIdentity(ticket), clamis);
                    context.User = new ClaimsPrincipal(identity);
                }
            }
            catch
            {
                /* 有异常也不要抛出，防止攻击者试探。 */
            }
        }
    }
}