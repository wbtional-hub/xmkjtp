using Abp.Web.Models;
using Abp.WebApi.Controllers;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Web;
using System.Web.Http;
using System.Web.Security;
using Yczy.Common.Model;
using Yczy.Common.Service;
using Yczy.Core;

namespace Yczy.Common.WebApi
{
    /// <summary>
    /// 基础操作
    /// </summary>
    public class BaseController : ApiController
    {
        const string KEY = "DYYUoaL2htRFkUrmvd2xmy6042t6YxG1";

        const string SUCCESS_MESSAGE = "操作成功";

        /// <summary>
        /// 保存验证码的CookieName
        /// </summary>
        const string CAPTCHA_COOKIE_NAME = "_c";

        private static readonly RSACrypt _rsa = new RSACrypt();

        private static readonly ICaptchaManager _captchaManager = new CaptchaManager();

        private readonly IUserAppService _userAppService;

        private readonly IRoleAppService _roleAppService;

        /// <summary>
        /// 构造函数
        /// </summary>
        /// <param name="userAppService"></param>
        /// <param name="roleAppService"></param>
        public BaseController(IUserAppService userAppService, IRoleAppService roleAppService)
        {
            _userAppService = userAppService;
            _roleAppService = roleAppService;
        }

        /// <summary>
        /// 登录
        /// </summary>
        /// <param name="username">用户名</param>
        /// <param name="password">密码（密文）</param>
        /// <param name="code">验证码</param>
        /// <returns></returns>
        [HttpGet]
        public AjaxResponse<LoginResultDto> Login(string username, string password, string code)
        {
            AjaxResponse<LoginResultDto> ajaxResponse = new AjaxResponse<LoginResultDto>(true) { Success = false };
            ajaxResponse.Error = new ErrorInfo();

            #region 空值校验

            if (string.IsNullOrEmpty(username) || string.IsNullOrEmpty(password))
            {
                ajaxResponse.Error.Message = "用户名和密码不能为空";
                return ajaxResponse;
            }

            #endregion

            #region 验证码校验

            code = code.Trim().ToLower();
            //移动端传值不校验
            if (!code.Equals("client"))
            {
                var cookies = HttpContext.Current.Request.Cookies;
                if (cookies == null || !cookies.AllKeys.Contains(CAPTCHA_COOKIE_NAME))
                {
                    ajaxResponse.Error.Message = "验证码不能为空";
                    return ajaxResponse;
                }
                string captcha = cookies[CAPTCHA_COOKIE_NAME].Value;
                if (string.IsNullOrEmpty(code) || string.IsNullOrEmpty(captcha))
                {
                    ajaxResponse.Error.Message = "验证码不能为空";
                    return ajaxResponse;
                }
                captcha = Encrypt.AesDecrypt(captcha);
                var index = captcha.IndexOf(",");
                captcha = captcha.Substring(0, index);
                if (code.ToLower() != captcha.ToLower())
                {
                    ajaxResponse.Error.Message = "验证码不正确";
                    return ajaxResponse;
                }
            }

            #endregion

            User model = _userAppService.GetByKey(username);
            if (model == null)
            {
                ajaxResponse.Error.Message = "用户名不存在，请检查您的输入是否有误！";
                return ajaxResponse;
            }

            if (model.LockoutEnabled)
            {
                ajaxResponse.Error.Message = "当前用户已被锁定，请联系管理员";
                return ajaxResponse;
            }
            if (model.LockoutEnd.HasValue && DateTime.Now <= model.LockoutEnd)
            {
                ajaxResponse.Error.Message = string.Format("当前用户已被锁定，请在{0}后再试", model.LockoutEnd.Value.ToString("yyyy-MM-dd HH:mm:ss"));
                return ajaxResponse;
            }

            password = _rsa.Decrypt(password);
            if (password == _rsa.Error_Value)
            {
                ajaxResponse.Error.Message = "密码格式错误";
                return ajaxResponse;
            }
            password = Encrypt.AesEncrypt(password, KEY);
            string currentPassword = _userAppService.GetPassword(model.TenantId, model.Id);
            if (!password.Equals(currentPassword))
            {
                int accessFailedCount = model.AccessFailedCount + 1;
                DateTime? lockoutEnd = null;
                bool? lockoutEnabled = null;
                string message;
                if (accessFailedCount >= 5 && accessFailedCount < 8)
                {
                    lockoutEnd = DateTime.Now.AddMinutes(5);
                    message = $"用户名或密码错误，连续登录失败达到{accessFailedCount}次，请5分钟后再试";
                }
                else if (accessFailedCount >= 8 && accessFailedCount < 10)
                {
                    lockoutEnd = DateTime.Now.AddDays(1);
                    message = $"用户名或密码错误，连续登录失败达到{accessFailedCount}次，请24小时后再试";
                }
                else if (accessFailedCount >= 10)
                {
                    lockoutEnd = null;
                    lockoutEnabled = true;
                    message = $"用户名或密码错误，连续登录失败达到{accessFailedCount}次，用户被锁定";
                }
                else
                {
                    message = "用户名或密码错误，请检查您的输入是否有误！";
                }
                _userAppService.UpdateAccessFailedInfo(model.TenantId, model.Id, accessFailedCount, lockoutEnd, lockoutEnabled);
                ajaxResponse.Error.Message = message;
                return ajaxResponse;
            }
            _userAppService.UpdateAccessFailedInfo(model.TenantId, model.Id, 0, null, null);
            AuthManager.Login(model.UserName, model.RealName, model.Id.ToString(), model.TenantId.HasValue ? model.TenantId.ToString() : null);
            //登录成功，删除验证码Cookie
            HttpContext.Current.Response.Cookies[CAPTCHA_COOKIE_NAME].Expires = DateTime.Now.AddDays(-1);
            ajaxResponse.Success = true;
            ajaxResponse.Error.Message = "登录成功";

            List<string> roleCodeList = _roleAppService.GetListByUserId(model.Id).Items.Select(x => x.Code).ToList();

            LoginResultDto dto = new LoginResultDto()
            {
                UserId = model.Id,
                UserName = model.UserName,
                RealName = model.RealName,
                Avatar = "Styles/Common/Images/male.png",
                OrganizationId = model.OrganizationId,
                OrganizationName = model.OrganizationName,
                WechatOpenId = model.WechatOpenId,
                RoleCodeList = roleCodeList
            };

            ajaxResponse.Result = dto;
            return ajaxResponse;
        }

        /// <summary>
        /// 注册用户
        /// </summary>
        /// <param name="dto"></param>
        /// <returns></returns>
        [HttpPost]
        public AjaxResponse<bool> Register(RegisterUserDto dto)
        {
            AjaxResponse<bool> ajaxResponse = new AjaxResponse<bool>(true) { Success = false };
            ajaxResponse.Error = new ErrorInfo();

            #region 用户名存在检查

            User model = _userAppService.GetByKey(dto.UserName);
            if (model != null)
            {
                ajaxResponse.Error.Message = "用户名已存在！";
                return ajaxResponse;
            }

            #endregion
            ajaxResponse.Success = true;
            ajaxResponse.Result = _userAppService.Register(dto);
            return ajaxResponse;
        }

        /// <summary>
        /// 退出登录
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public AjaxResponse<bool> Logout()
        {
            FormsAuthentication.SignOut();
            return new AjaxResponse<bool>(true) { Result = true };
        }

        /// <summary>
        /// 是否登录
        /// </summary>
        /// <returns></returns>
        [HttpGet]
        public AjaxResponse<bool> IsLogin()
        {
            return new AjaxResponse<bool>(true) { Result = this.User.Identity.IsAuthenticated };
        }

        /// <summary>
        /// 获取图形验证码
        /// </summary>
        /// <returns>返回验证码的图片</returns>
        public HttpResponseMessage GetCaptcha()
        {
            string code = string.Empty;
            var img = _captchaManager.Generate(out code);

            MemoryStream ms = new MemoryStream();
            img.Save(ms, System.Drawing.Imaging.ImageFormat.Png);
            HttpResponseMessage result = new HttpResponseMessage(HttpStatusCode.OK);
            result.Content = new ByteArrayContent(ms.ToArray());
            result.Content.Headers.ContentType = new MediaTypeHeaderValue("image/png");

            //加密保存到HttpOnly的Cookie里
            code = Encrypt.AesEncrypt(string.Concat(code, System.DateTime.Now.ToString(",ssfff")));
            HttpCookie cookie = new HttpCookie(CAPTCHA_COOKIE_NAME, code);
            cookie.HttpOnly = true;
            cookie.Secure = FormsAuthentication.RequireSSL;
            cookie.Domain = FormsAuthentication.CookieDomain;
            cookie.Path = FormsAuthentication.FormsCookiePath;
            cookie.Expires = System.DateTime.Now.AddMinutes(10);//验证码在10分钟内有效
            HttpContext.Current.Response.Cookies.Remove(cookie.Name);
            HttpContext.Current.Response.Cookies.Add(cookie);
            return result;
        }

        //private User GetUser(string username, string password)
        //{
        //    string filename = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App_Data", "UserData.txt");
        //    string content = File.ReadAllText(filename, Encoding.UTF8);
        //    var list = JsonConvert.DeserializeObject<IList<User>>(content);
        //    return list.Where(x => x.Username.Equals(username) && x.Password.Equals(password)).FirstOrDefault();
        //}


        [HttpGet]
        public AjaxResponse<LoginResultDto> Verify(string ticket)
        {
            try
            {
                string content = Decrypt(HttpUtility.UrlDecode(ticket));
                DateTime dt = DateTime.ParseExact(content, "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.None);
                var sp = DateTime.Now - dt;
                if (sp.TotalHours < 1)
                {
                    return Login("diaodu1", "qS7gIIfvaepA8BfhOgLSFDknbWVG2XQcpHnI0UKbKopAe2OjdDwNruqlkfDxAJWf4%2B9VLFMRVaW0XocqUvqMG9tAWdKUbk%2B9p5zAazx73QFjrcrXn6SofXkltZutZoaUvB9AvlKF/ycvCTiThW0S7IFG9ctkI75InIZvmPx22Zw=", "client");
                }
                return new AjaxResponse<LoginResultDto>(false) { };
            }
            catch
            {
                return new AjaxResponse<LoginResultDto>(false) { };
            }
        }

        /// <summary>
        /// 跳转到指定页面
        /// </summary>
        /// <param name="ticket"></param>
        /// <param name="url"></param>
        /// <returns></returns>
        [HttpGet]
        public HttpResponseMessage JumpTo([FromUri] string ticket, [FromUri] string url)
        {
            HttpResponseMessage resp = new HttpResponseMessage(HttpStatusCode.Moved);
            try
            {
                string content = Decrypt(ticket);
                DateTime dt = DateTime.ParseExact(content, "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.None);
                var sp = DateTime.Now - dt;
                if (sp.TotalHours < 1)
                {
                    Login("diaodu1", "qS7gIIfvaepA8BfhOgLSFDknbWVG2XQcpHnI0UKbKopAe2OjdDwNruqlkfDxAJWf4%2B9VLFMRVaW0XocqUvqMG9tAWdKUbk%2B9p5zAazx73QFjrcrXn6SofXkltZutZoaUvB9AvlKF/ycvCTiThW0S7IFG9ctkI75InIZvmPx22Zw=", "client");
                    resp.Headers.Location = new Uri(HttpUtility.UrlDecode(url), UriKind.Relative);
                    return resp;
                }
                resp.Headers.Location = new Uri("/404.html", UriKind.Relative);
                return resp;
            }
            catch
            {
                resp.Headers.Location = new Uri("/404.html", UriKind.Relative);
                return resp;
            }
        }

        #region 加解密

        const string Key = "Xmps6688";

        private void GeneralKeyIV(string keyStr, out byte[] key, out byte[] iv)
        {
            byte[] bytes = Encoding.UTF8.GetBytes(keyStr);
            key = SHA256Managed.Create().ComputeHash(bytes);
            iv = MD5.Create().ComputeHash(bytes);
        }

        private string Decrypt(string val)
        {
            if (string.IsNullOrEmpty(val))
                return null;

            using (AesManaged des = new AesManaged())
            {
                byte[] inputByteArray = Convert.FromBase64String(val);
                byte[] _key;
                byte[] _iv;
                GeneralKeyIV(Key, out _key, out _iv);
                des.Key = _key;
                des.IV = _iv;
                using (MemoryStream ms = new MemoryStream())
                {
                    using (CryptoStream cs = new CryptoStream(ms, des.CreateDecryptor(), CryptoStreamMode.Write))
                    {
                        cs.Write(inputByteArray, 0, inputByteArray.Length);
                        cs.FlushFinalBlock();
                        return Encoding.UTF8.GetString(ms.ToArray());
                    }
                }
            }
        }

        #endregion 
    }
}
